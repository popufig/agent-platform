# FastClaw 隔离设计解析 + 两类 Agent 场景映射 + 向 hermes/pi 移植评估

> 前置文档：[agent-instance-isolation-analysis.md](agent-instance-isolation-analysis.md)（pi/hermes 多实例强隔离研究，2026-07-22）。
> 本篇回答三个问题：① FastClaw 是怎么实现"runtime 在外、执行在沙箱、多实例隔离"的；② 它如何同时支撑"个人 agent"和"团队/domain agent"两类形态；③ 这套设计能否搬到 hermes 或 pi。
> 方法：一轮深度代码研究 + 8 条承重结论对抗验证（4 CONFIRMED / 4 PARTIALLY_CONFIRMED / 0 REFUTED，修正已并入）。仓库：/Users/simon/Documents/AI/agents/fastclaw（Go 1.25 单二进制）。

## 一、FastClaw 的隔离模型（已验证）

FastClaw 与 pi/hermes 是**范式级差异**：pi/hermes 用"目录 + 进程"当实例边界，FastClaw 用"**数据库复合键**"当实例边界。一个 Go 二进制 + 一个 SQLite/Postgres 承载 N 个 agent × M 个用户。

### 1. Agent = 数据库行，文件系统只是可重建缓存

- `agents` 表：`id, user_id(owner), name, config, is_public`（internal/store/database.go:1486-1494）。
- 身份/记忆文件（SOUL.md/IDENTITY.md/MEMORY.md/USER.md…）存 `agent_files` 表，**主键 `(agent_id, user_id, filename)`**（database.go:1601-1608）；会话、配置、知识库同样按复合键入库。
- 磁盘上的 `agents/<id>/agent/skills/`、`workspaces/<id>/` 只是物化缓存，可随时重建（gateway/userspace.go:57-71）。这是无状态多副本部署的前提。

### 2. 两类 agent 是同一套机制的两个查询模式（核心发现）

**读路径 overlay，按文件类别选择共享或私有**：

- `GetAgentFile`（database.go:2988-3013）一条 SQL：`WHERE user_id IN (调用者, agent所有者) ORDER BY 调用者优先 LIMIT 1`——调用者有自己的行就用自己的，否则回退到 owner 的共享模板行。
- `GetAgentFileExact`（database.go:3020-3037）：只查调用者自己的行，不回退。
- **分派规则在 ContextBuilder**（internal/agent/context.go:246-264）：`USER.md`、`MEMORY.md` 走 Exact（每个使用者私有）；`SOUL/IDENTITY/AGENTS/BOOTSTRAP/HEARTBEAT/TOOLS` 走 overlay（共享身份）。
- **写永远落在调用者自己的 `(agent_id, user_id, filename)` 行**（SaveAgentFile database.go:3042-3065）——使用者的个性化永远不会污染共享模板。注意：这个保证由调用方传 chatter uid 来维持（manager.go:202-210），store 本身不拦（owner 编辑共享身份走的就是同一接口）。

**会话分区**：`sessions` 主键 `(user_id, agent_id, session_key)`，另有 `(channel, account_id, chat_id)` 路由三元组和 `chatter_user_id`（实际对话参与者）（database.go:1504-1525）。外部应用的终端用户按 `(API key 所有者, external_id)` 幂等铸造为 `app_user`（auth.go:255-291，`X-Fastclaw-End-User` 头或 OpenAI `user` 字段）。

**公共 agent 的接入**：`is_public` 开关 + `UserSpace.EnsureAgent` 惰性挂载（userspace.go:365-626）——非 owner 使用公共 agent 时，会话/记忆全部键控在**使用者自己**的 user_id 下，身份/skills 因为是 agent_id 键控而天然共享。

### 3. 四层作用域配置，shadow-by-name

`configs` 表按所有权对键控：`('','')`=系统、`(X,'')`=用户私有、`('',Y)`=agent 官方、`(X,Y)`=用户对某 agent 的覆盖（database.go:1622-1643）。解析在 internal/scope/scope.go：由外向内走 system → user → agent → (user,agent)，内层按 name 遮蔽外层；Provider 整条替换（scope.go:76-117），Setting 字段级合并，禁用的内层行可"抹除"外层条目。

- **个人凭证**：`(user=X, agent='')` 的 provider 行就是该用户的私人 LLM key，只有他的 agent 能读到（scope.go:143-165，manager.go:18-39）。
- 验证修正：channel 配置已迁出 configs 表（有专门 `channels` 表，configs 里是遗留行）；`(X,Y)` 第四层对 provider/setting 实际上互斥不用。移植时以 provider/setting 的三层模型为准。

### 4. 沙箱：执行层的工具，带硬凭证边界

- Executor 抽象（sandbox/executor.go:13-28）：Exec/ReadFile/WriteFile/ListDir，后端 docker/e2b/boxlite；能力接口按需断言（快照、远端工作区、端口暴露）。
- **粒度**：`ExecutorPool.Get(agentID, projectID, sessionID)`——容器按 session 隔离；project 共享的是**文件系统层**（bind mount / workspace store 作用域），容器仍 per-session（验证修正：接口注释说共享容器是过时的，实际实现是 FS 共享 + 容器隔离）。
- **生命周期**：懒创建（首次工具调用才起容器，纯聊天 agent 零成本）+ 空闲回收（默认 ~10 分钟，配置在 userspace.go:152-156）+ 创建时从持久 store 水合 `/workspace`、远端后端（E2B）每次执行后差量同步回 store、回收前快照。
- **部署模式 = 单点路由开关**（buildinfo.go）：`FASTCLAW_DEPLOY=hosted` → 所有 exec/文件操作强制进沙箱；自托管默认宿主 shell、模型按调用 `exec(sandbox:true)` 自愿进沙箱；`FASTCLAW_SANDBOX_ENFORCE=1` 在自托管拿到 hosted 级锁定。路由决策集中在 `routeFor`（tools/route.go:71-119）。
- **凭证边界**：DB、LLM 调用、provider key 全部留在 gateway 进程；子进程 env 在 exec 前**清洗掉所有含 SECRET/TOKEN/API_KEY/DSN/AWS_ 的变量**（tools/env_scrub.go:14-93，起因是真实泄漏事故）。验证修正：还有一个 AES-GCM 加密的 per-user 凭证文件存储（provider/credentials.go），但其 InjectEnv **是死代码、运行时未接线**，且 KEK 是弱派生（混淆级）——移植时不要照搬这块。

### 5. 进程模型：单进程多租户 + 按会话串行

- 一个 gateway 进程跑所有 agent；没有 per-agent actor。per-user 的 `UserSpace` 惰性加载、30 分钟空闲逐出（userspace.go:942-1099）。
- **并发隔离按会话不按 agent**：每个 `channel:accountID:chatID` 一条 FIFO goroutine 串行处理，全局信号量（默认 10）限流（taskqueue/queue.go:42-159）。串扰靠"所有 store 调用都带复合键"这个结构性约束防住，不靠内存隔离。
- 多副本：per-(channel, account) 的 Redis SetNX 租约保证一个 bot token 只被一个副本轮询（rediscoord/lease.go:28-82），DB 表兜底。

## 二、两类 Agent 场景映射

Boss 的需求：**个人 agent**（一人一个、互相隔离、个人权限）+ **团队/domain agent**（多人共用、不做按人权限特殊处理）。

### FastClaw：两类都是原生特性

| | 个人 agent | 团队/domain agent |
|---|---|---|
| 实例形态 | user 拥有的 agent 行（`agent_quota` 限额；管理员可用 `forkFrom` 从模板克隆开通——仅管理员，自助路径静默忽略以防克隆他人 agent） | `is_public` agent，或绑定 IM channel 的共享 agent |
| 身份/skills | 私有 | agent_id 键控 → 所有使用者共享 |
| 会话/记忆 | 本人 | **按 chatter_user_id 自动分区**（USER.md/MEMORY.md 走 Exact 查询） |
| 权限/凭证 | `(user,'')` 作用域的**个人 provider key**，只有本人的 agent 读到 | `shareModelConfig`（默认开）：**所有使用者以 owner 的凭证和模型执行**——正是"不做按人特殊处理"，权限模型 = 单一服务身份 |
| 执行隔离 | 沙箱 per (agent, session) | 同左；面向不受信使用者时用 `FASTCLAW_SANDBOX_ENFORCE=1` |

关键洞察：FastClaw 证明了两类 agent **不需要两套架构**——差别只是三个数据维度的取值：文件的读取模式（overlay vs exact）、凭证的作用域层（user 层 vs owner 继承）、`is_public` 开关。

### hermes：个人 tier 现成，团队 tier 七成

- **个人 agent = profile per person**（前篇已验证）：每人一个 `HERMES_HOME`，个人凭证放 profile 的 `auth.json`/`.env`（注意 per-provider 全局回退与 OAuth 写回两个坑），`terminal.home_mode: profile` 隔离子进程 HOME。"个人权限"天然成立——profile 的凭证就是这个人的。
- **团队 agent = 一个共享 profile + gateway**：会话已按 `(platform, chat)` 键控，对话天然互不干扰；所有使用者以 profile 的服务凭证执行，无按人分支——符合"不做特殊处理"。**与 FastClaw 的差距**：profile 的记忆/skills 是全 profile 共享的，没有 per-chatter 的 USER.md/记忆分区。对 domain agent 来说"共享领域记忆"多半是特性不是缺陷；若需要按人个性化，需要移植 overlay 思路（改动集中在 memory/session 读写层的键上加 chatter 维度）。
- gateway 的 pairing/allowlist 管"谁能说话"，multiplex + profile_routes 管"哪条消息进哪个 profile"——把个人 profiles 和团队 profile 挂在同一个 gateway 下的路由机制已经存在。

### pi：两类 tier 都要靠上层 controller，但接缝干净

pi 没有用户概念，FastClaw 的设计恰好说明了**controller 该长什么样**（FastClaw 的 gateway 就是那个 controller）：

- **个人 agent** = 每人一个 root：`PI_CODING_AGENT_DIR=/instances/<user>`，个人 `auth.json`，controller 按人 spawn `pi --mode rpc`。
- **团队 agent** = 一个共享 agent root（skills/extensions/AGENTS.md 共享）+ controller 按 chatter 分会话：`--session-dir <agent-root>/sessions/<chatter>`——pi 的 `--session-dir` 参数正好是 per-chatter 分区的现成钩子。凭证从 agent root 的 `auth.json` 注入（owner 身份执行）。
- 必须移植的两个纪律：spawn 时 **env 清洗**（pi 的 RPC client 是 `{...process.env, ...opts.env}` 合并，默认全继承）；所有 SDK 调用**显式传 agentDir**（省略即静默回退共享全局目录）。

## 三、FastClaw 设计思想的移植清单

按"价值 ÷ 成本"排序：

| # | 设计思想 | 移植到 hermes | 移植到 pi |
|---|---|---|---|
| 1 | **exec 前 env 清洗**（env_scrub） | ★ 高值低成本：hermes 子进程默认继承完整 env | ★ 同样低成本：controller spawn 时清洗 |
| 2 | **部署模式单点门**（hosted/enforce 一个开关锁定全部执行路由） | ★ 高值：hermes 的 `terminal.backend`/`home_mode`/凭证回退是三处分散 opt-in，可归一成一个 "enforcement profile" | launcher 固化 `-e sandbox` + env，防止实例配置漂移 |
| 3 | **显式分层配置 + shadow-by-name** | ★ 直接对症：hermes 的 auth 全局回退（per-provider、且 OAuth 写回）就是"隐式做坏了的 overlay"——换成显式层级解析可根治凭证渗漏 | controller 层做 system→user→agent 三层，物化成每实例 `settings.json`/`auth.json` |
| 4 | **读路径 overlay 按文件类分共享/私有** | 团队 profile 要 per-chatter 个性化时移植：memory/session 键加 chatter 维度 | controller 用文件系统等价物：共享 root + per-chatter session dir |
| 5 | **沙箱懒创建 + 空闲回收 + 水合/同步** | hermes docker 后端已有容器复用，缺懒创建/空闲逐出的成本优化 | pi 沙箱 extension 是长连接 VM，可借鉴按需起停 |
| 6 | **会话级 FIFO 串行 + 全局信号量** | hermes gateway 已有类似结构 | controller 必备（每 chatter 一队列） |
| 7 | **Agent=DB 行、FS=缓存** | ✗ 重写级，不建议——hermes 的目录模型与其生态（skills 文件、CLI）深度耦合 | pi 本体不动；controller 的实例注册表可以用 DB（instance→root 映射、配额、公开标记） |
| 8 | 跨副本 channel 租约 | 仅当 gateway 要多副本时 | n/a |

## 四、结论与建议

1. **FastClaw 确实实现了 Boss 要的分离**，且比 pi/hermes 多走了一步：它把"实例"从部署概念（目录/进程）提升为**数据概念**（复合键），因此个人/团队两类 agent 只是查询模式差异，一套代码通吃。执行沙箱是带硬凭证边界的工具层，runtime（DB、LLM 调用、凭证）严格在外。
2. **设计思想可移植，实现不必照搬。** 对 hermes：#1/#2/#3 三项是低成本高回报的定向修补（尤其 #3 根治前篇发现的凭证回退问题），团队 agent 用共享 profile 即可落地，per-chatter 个性化再考虑 #4。对 pi：FastClaw 整体就是"pi 上层 controller"的参考实现——用 pi 的 RPC/root/session-dir 接缝拼出同构架构，pi 本体零改动。
3. **若 Go 技术栈可接受，FastClaw 值得直接评估采用**（两类 agent 开箱即用）。注意三个已验证的坑：面向不受信使用者必须 `FASTCLAW_SANDBOX_ENFORCE=1`（自托管默认宿主 shell）；skills 写路径即使 hosted 模式也落宿主盘（per-user bucket，多租户部署要核查隔离）；加密凭证存储是死代码且 KEK 弱派生，不要依赖。

### 最可能翻车的点（对抗验证输出）

1. **团队 agent = owner 凭证服务所有人**（FastClaw shareModelConfig 默认开；hermes/pi 同构方案亦然）——计费/配额要在上层按 chatter 记账，凭证轮换影响全体使用者。
2. **FastClaw 自托管默认不锁沙箱**——"沙箱是边界"只在 hosted/enforce 模式成立；把它当默认安全属性是误读。
3. **hermes 团队 profile 的记忆是全共享的**——当成 domain 知识库是特性，当成个人助理是事故；上线前明确定位。
4. **pi 的隔离是 opt-in**——controller 漏传一个 agentDir 或漏清洗一次 env，实例就静默共享全局状态/凭证。
5. **移植 overlay 到 hermes 会碰 auth 回退语义**——现有 per-provider 回退 + OAuth 写回是行为耦合，改层级解析时需要迁移方案而不是叠补丁。

---

*本文档所有 file:line 引用均经过独立验证 agent 对照源码核实（2026-07-22）。*
