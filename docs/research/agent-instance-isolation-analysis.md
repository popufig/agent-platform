# Agent 实例强隔离可行性分析：pi vs hermes-agent

> 研究问题：agent runtime 安装一次，通过配置生成多个 agent 实例；实例间会话、skills、CLI 配置、凭证、缓存完全隔离；执行部分放进沙箱（runtime 在沙箱外面）。现有代码是否隐含这种可能性？
>
> 方法：两个仓库各一轮深度代码研究，随后对 16 条承重结论逐条做对抗式源码验证（全部 CONFIRMED 或 PARTIALLY_CONFIRMED，无 REFUTED；下文已并入修正）。日期：2026-07-22。

## 一句话结论

**两个仓库都支持这个形态，且都把"runtime 层隔离"归结为同一个架构决策——单一可覆盖的状态根目录；差别在成熟度：**

- **hermes-agent：不是隐含可能性，而是已落地、有测试的产品特性（profiles）**。`hermes -p <name>` = 一个隔离实例；`terminal.backend` 可插拔执行后端 = 沙箱在执行层、runtime 在外。剩下的坑全在配置层（凭证回退、子进程 HOME、固定端口），不需要改架构。
- **pi：架构上隐含支持，但"实例"不是一等概念**。机制齐全（单根 env var + SDK 全参数注入 + 双层执行抽象 + 三个现成沙箱路由实现），需要一层薄 launcher 把 `实例 = {根目录 + 进程环境 + 路由扩展}` 组装起来。

## 隔离责任分层（对应场景中"沙箱管一部分，runtime 管另一部分"）

| 层 | 负责的隔离 | pi 的机制 | hermes 的机制 |
|---|---|---|---|
| 沙箱（执行层） | 文件系统 / 进程 / 网络 | extension 覆盖内置工具的 `*Operations`，或 agent-core 的 `ExecutionEnv` | `terminal.backend`：local / docker / ssh / singularity / modal / daytona |
| runtime（沙箱外） | 会话、skills、配置、凭证、缓存的状态隔离 | `PI_CODING_AGENT_DIR` 单根派生一切 | `HERMES_HOME` 单根派生一切，profiles 产品化 |
| runtime（沙箱外） | 凭证作用域 | 每根一个 `auth.json`（文件级） | profile `auth.json` + gateway 的 per-turn secret scope |
| runtime（沙箱外） | 实例路由（哪个会话进哪个实例） | 无（自己编排，`--mode rpc` stdio 子进程是现成接缝） | gateway `profile_routes`：platform+guild+chat+thread → profile |
| runtime（沙箱外） | 资源冲突（端口 / 锁） | 基本无端口；锁在根目录内 | 固定端口需 per-profile 覆盖 |

---

## pi（/Users/simon/Documents/AI/agents/pi）

### 已具备的机制

**1. 单一可覆盖状态根。** `getAgentDir()`（packages/coding-agent/src/config.ts:515-521）：`PI_CODING_AGENT_DIR` env → 默认 `~/.pi/agent`。所有可变状态从它派生：`auth.json`、`settings.json`、`sessions/`、`skills/`、`extensions/`、`prompts/`、`themes/`、`models.json`、`bin/`（托管二进制）、keybindings、项目信任库（config.ts:524-565 等）。程序资产另有 `PI_PACKAGE_DIR`（config.ts:366-387），因此 N 个实例可共享一份安装、各持一个根。

**2. 会话天然按 (根, cwd) 分树。** JSONL 每会话一个文件，默认路径 `<agentDir>/sessions/--<编码后的cwd>--`（session-manager.ts:476-489）。不同根的两个进程写完全不相交的目录树。注意：这是按路径约定的隔离，不是强制的——`--session-dir`/env/settings 三个来源都能把两个实例指到同一目录；`SessionManager.open` 不带 sessionDir 时会写入被打开文件所在的树（session-manager.ts:1548）。

**3. runtime 是路径全注入的库。** `Agent` 类（packages/agent/src/agent.ts:170-228）不碰文件系统、不读全局状态；`createAgentSession({ cwd, agentDir, sessionManager, settingsManager, resourceLoader, modelRuntime, ... })`（core/sdk.ts:33-82）一个 `agentDir` 扇出到所有子服务（sdk.ts:164-177）。**关键 caveat：隔离是 opt-in 的**——省略 `agentDir` 时，SDK 和低层入口（`loadSkills`、`discoverAndLoadExtensions`、`SettingsManager.create` 等）静默回退到进程全局的 `getAgentDir()`，即共享的 `~/.pi/agent`。嵌入式用法必须每个调用点显式传根。

**4. 执行边界双层抽象 + 三个现成沙箱实现。**
- coding-agent 层：每个内置工具有 `*Operations` 接口（`BashOperations` core/tools/bash.ts:56-74，文档明说"Override these to delegate command execution to remote systems"；read/write/edit/grep/find/ls 同构），工厂函数接受 `{ operations }`。
- agent-core 层：`ExecutionEnv extends FileSystem, Shell`（packages/agent/src/harness/types.ts:340），`AgentHarness` 整体注入。
- 现成实现（examples/extensions/）：**gondolin**（QEMU micro-VM，7 个内置工具 + `!` 命令全部进 VM，宿主 cwd 挂载为 /workspace，认证留在宿主）、**sandbox**（@anthropic-ai/sandbox-runtime：macOS sandbox-exec / Linux bubblewrap）、**ssh**（Operations 走远程）。官方 containerization.md 把"runtime 在外、工具在沙箱内"列为一等模式。
- **覆盖范围 caveat：只有内置工具被路由**。extension 自己注册的自定义工具仍在宿主执行，除非它们也委托。

**5. 编排接缝。** `--mode rpc` 是 stdio JSONL（rpc-client.ts:93-97 spawn 子进程，每实例自己的 cwd/env），无网络端口。天然适合一个 controller 拉起 N 个隔离子进程。注意 env 是 `{...process.env, ...options.env}` 合并——想要干净凭证边界要显式清理继承的 provider keys。

### 实例间串扰点（对抗验证发现，按严重度）

1. **进程 env 里的 provider API keys（`ANTHROPIC_API_KEY` 等）跨实例共享**，除非 per-process 注入或改用每根 `auth.json`。
2. **逃逸单根的共享路径**：全局 skills `~/.agents/skills`（trust-manager.ts:181-186）、HuggingFace token `~/.cache/huggingface/token`、`~/.bun` 全局包解析——不随 `PI_CODING_AGENT_DIR` 走。
3. **同 cwd 的项目级状态共享**：`<cwd>/.pi/settings.json` 及其锁按项目路径共享，两实例进同一项目目录时会互相影响。
4. **安装遥测默认开启（opt-out）**：`enableInstallTelemetry` 默认 true（settings-manager.ts:940-942），`PI_TELEMETRY=0` 或 `PI_OFFLINE` 关闭；analytics 才是 opt-in。
5. 小项：HTML 导出用固定 `$TMPDIR/session.html`（并发覆写）；Anthropic OAuth 回调固定端口 53692（仅交互式登录时冲突）；`fd`/`rg` 每根重复下载（磁盘浪费）。
6. **进程内多实例不支持**（全局 undici dispatcher 覆写 `globalThis.fetch`、按单一 cwd 键控的 extension 缓存）→ 必须一进程一实例，这也是 RPC 层假设的模型。

### pi 的最小落地路径

```
每实例 launcher：
  PI_CODING_AGENT_DIR=/instances/<name>   # 唯一的高杠杆开关
  PI_PACKAGE_DIR=<共享安装>
  干净的 process env（只注入该实例的 provider key，或预写 <根>/auth.json）
  pi -e <根>/extensions/<sandbox|gondolin|ssh>   # 执行进沙箱
编排：spawn N × `pi --mode rpc`（stdio），或 SDK 显式全注入
```

缺口是工效性的不是架构性的：没有 `--agent-dir` CLI flag（只有 env var）、没有打包好的 profile 概念、上述 2/3/4 串扰点要么接受要么小改。

---

## hermes-agent（/Users/simon/Documents/AI/agents/hermes-agent）

### 已具备的机制

**1. 单根 + 三级解析。** `get_hermes_home()`（hermes_constants.py:107-132）：ContextVar override → `HERMES_HOME` env → `~/.hermes`。config.yaml、skills/、.env、state.db、auth.json、cache/、cron/、checkpoints 全部派生。

**2. profiles 是一等产品特性。** `hermes -p <name>` 在**任何模块 import 之前**预解析并写入 `HERMES_HOME`（hermes_cli/main.py:465-647，注释明说因为很多模块 import 时缓存路径）；`hermes profile create|use|delete|alias|export|import`，clone 模式（--clone/--clone-all/--clone-from/--no-skills）；每 profile 自动建 memories/sessions/skills/cron/home 等目录（profiles.py:40-54）；wrapper 脚本 `~/.local/bin/<name>` → `hermes -p <name>`（profiles.py:435-476）。有整套隔离测试（test_profile_isolation_runtime.py、test_cross_profile_guard.py、test_skills_tool_profile_scope.py 等）。

**3. 会话/技能 per profile。** SQLite `state.db` + `sessions/` 都在 `HERMES_HOME` 下；不同根 = 不同 DB 文件，无锁竞争。skills 每 profile 一棵树，从共享 bundled 目录按 profile 播种（通过带显式 `HERMES_HOME` 的子进程，profiles.py:1183-1225），另有 `.no-bundled-skills` 退出标记和相对 `HERMES_HOME` 解析的额外搜索路径。

**4. 执行后端可插拔（正是"沙箱在执行层"）。** `BaseEnvironment` ABC（tools/environments/base.py:390）+ local/docker/ssh/singularity/modal/daytona 六个实现；`terminal.backend`（env `TERMINAL_ENV`）选择（terminal_tool.py:1484+）。只有工具执行跨边界，runtime 进程留在启动处。docker 后端 per-instance 容器 `hermes-<uuid8>`，沙箱目录默认 `HERMES_HOME/sandboxes`（随 profile 走）。**caveat：容器按 hermes-task-id/hermes-profile label 复用且 `docker_persist_across_processes` 默认 true**——同 label 的新进程会重挂旧容器，真隔离要求 task/profile 标识不同。

**5. gateway 双模型 + 路由。** 默认每 profile 一个 gateway 进程；可选进程内 multiplexer（`gateway.multiplex_profiles`），per-turn 用 `_profile_runtime_scope`（gateway/run.py:1523-1555）同时切 `HERMES_HOME` override 和 secret scope；`gateway.profile_routes` 把 platform+guild+chat+thread 层级路由到 profile（仅 multiplex 开启时生效）。

### 实例间串扰点（对抗验证发现，按严重度）

1. **凭证回退比表面更宽，且不是纯只读。** 回退是 **per-provider** 的：profile 即使有自己的 `auth.json`，缺某个 provider 的条目就按 provider 回退到全局根 `auth.json`（auth.py:1403-1447）——建了本地文件不等于切断回退，必须每个用到的 provider 都有本地条目。更隐蔽的是 **OAuth refresh token 轮换会写回全局根**（`_write_through_xai_oauth_to_global_root` auth.py:4066-4106，Nous 同类路径）——profile 进程会改全局文件，这是跨实例耦合最深的一条。另外 `hermes update` 会把默认安装的 `.env` 复制给没有 `.env` 的 profile（backfill_profile_envs，profiles.py:1228-1277）。
2. **工具子进程 HOME 默认是真实 OS HOME**（共享 `~/.ssh`、`~/.aws`、各种 CLI 缓存）。强隔离要 `terminal.home_mode: profile`（`TERMINAL_HOME_MODE=profile`）切到 `{HERMES_HOME}/home`；且该目录必须已存在，否则**静默不隔离**（正常 profile 创建会建好；手工 ad-hoc `HERMES_HOME` 不会）。
3. **固定端口**：api_server 8642、webhook 8644、wecom/bluebubbles 8645、msgraph/line 8646、feishu 8765（仅 webhook 模式绑定）、sms 8080、whatsapp_cloud 8090。独立 per-profile gateway 并发会冲突，需每 profile `.env` 覆盖（`API_SERVER_PORT`、`WEBHOOK_PORT` 等）；multiplex 模式下由默认 profile 独占监听、secondary 绑端口会被跳过。
4. **进程内 multiplex 是弱隔离**：30+ 模块 import 时缓存 `get_hermes_home()`（`DEFAULT_DB_PATH` hermes_state.py:153、skills_tool、checkpoint_manager、process_registry、auxiliary_client 等），ContextVar override 对它们无效；代码库自己也靠"子进程 + 显式 HERMES_HOME"绕过。**分进程模型完全没有这个问题**——这也是官方默认模型。
5. 部署注意：不带 `-p` 时 sticky 的 `<root>/active_profile` 文件会静默重定向 HERMES_HOME——服务化部署务必显式 `-p` 或 env。

### hermes 的最小落地路径（纯配置，零代码改动）

```
每实例：
  hermes profile create <name>            # 或 HERMES_HOME=<root>/profiles/<name>
  每 profile 自己的 auth.json（每个 provider 都有本地条目）+ .env（端口覆盖）
  terminal.home_mode: profile             # 子进程 HOME 隔离
  terminal.backend: docker|ssh|...        # 执行进沙箱，runtime 在外
运行：每 profile 一个进程（hermes -p <name> / wrapper alias / per-profile gateway 服务）
路由：独立 gateway per profile，或 multiplex + profile_routes
```

若要求"零凭证渗漏"，额外二选一：全局根 `auth.json` 留空，或接受/修改 OAuth 写回全局的行为（这是唯一可能需要动代码的点）。

---

## 对比总评

| 维度 | pi | hermes-agent |
|---|---|---|
| 单根派生全部状态 | ✅ `PI_CODING_AGENT_DIR`（env-only） | ✅ `HERMES_HOME`（env + `-p` flag + ContextVar） |
| 实例作为一等概念 | ❌ 自己组装 | ✅ profiles（CRUD、clone、wrapper、测试） |
| 会话隔离 | ✅ 按根分树（约定式） | ✅ 按根分 DB/目录 |
| skills 隔离 | ✅ 根 + 项目两级 | ✅ per-profile + 播种机制 |
| 凭证隔离 | ⚠️ env keys 共享；auth.json 按根 | ⚠️ per-provider 全局回退 + OAuth 写回 |
| 执行沙箱（runtime 在外） | ✅ Operations/ExecutionEnv + 3 个现成实现（示例级） | ✅ 6 个执行后端（产品级） |
| 多实例编排 | ⚠️ RPC stdio 接缝，需自建 controller | ✅ per-profile gateway 服务 / multiplex + 路由 |
| 进程内多实例 | ❌（全局 dispatcher/缓存） | ❌（import 时缓存路径） |
| 主要缺口 | 工效层：launcher/profile 封装 | 配置层：凭证/HOME/端口三组默认值 |

**共同的架构结论**：两者都验证了同一个设计模式——**runtime 层隔离 = "单一可覆盖状态根 + 一进程一实例"，执行层隔离 = "工具执行藏在可替换接口后面"**。沙箱负责文件/进程/网络；runtime 负责状态路径、凭证作用域、端口分配和会话路由。若 Boss 要自建这种 runtime，hermes 的 profiles + secret scope + 端口教训是产品化参照，pi 的 SDK 全注入 + Operations 接缝是干净的库级参照。

---

## 补充：hermes profile 隔离强度的诚实评估（2026-07-24）

**结论：profile 开箱即用的隔离是"防误用"级，不是"防对抗"级。** 缺口分三类，收敛难度递增：

### A 类：默认值反隔离（配置可修，但默认是共享的）
1. auth per-provider 全局回退（auth.py:1403-1447）
2. 子进程 HOME 默认真实 `~`（TERMINAL_HOME_MODE 默认 auto）
3. `hermes update` 的 .env backfill（profiles.py:1228-1277）
4. 固定端口族
5. sticky `active_profile` 静默重定向

### B 类：机制性缺口（配置修不掉，需代码或外层封装）
1. **OAuth refresh 写回全局根 auth.json**（auth.py:4066-4106）——纯配置无法关闭，只能全局根留空或改代码
2. **没有一键 strict 模式**——强隔离需要 5-6 处配置各自拧紧，漏一处**静默失效**（如 home_mode 目标目录不存在时静默退回真实 HOME）。这是 FastClaw `FASTCLAW_DEPLOY=hosted` 单点门最值得移植的原因
3. 进程内 multiplex 的 30+ import-time 路径缓存（分进程部署则无此问题）

### C 类：结构性边界（"强隔离"的真正天花板）
1. **所有 profile 同一 OS 用户、同一安装——目录隔离是约定式的，不是强制式的。** 执行后端为 local 时，agent（LLM 驱动）一条 `cat ~/.hermes/profiles/<other>/auth.json` 即跨界。
2. **补救正是执行沙箱（已补验，docker.py:640-790）**：`terminal.backend: docker` 时挂载全部是 profile 作用域（per-task sandbox dir、本 profile skills/cache，默认 `--network=none`），容器内摸不到兄弟 profile。挂入沙箱的凭证是 skill 声明制 + 只读 + 防路径穿越 + **拒绝主凭证库**（`.env`/`auth.json`/`mcp-tokens/` 由 file_safety 守卫拦截，credential_files.py:60-140）——设计清醒，但意味着"非 local 后端"必须是强制项而非可选项。
3. **runtime 进程本身持有全部 master 凭证，运行在沙箱外同一 UID 下。** 若威胁模型包含"某实例 runtime 被攻破"（prompt injection 升级到 runtime 层工具滥用、供应链投毒），profile 间无任何防护。对抗级强隔离 = 每实例把整个 runtime 也容器化（官方 Docker 镜像 `HERMES_HOME=/opt/data` 正是此形态，per-instance 一容器）或每实例一个 OS 用户。

### hermes 强隔离硬化清单（若选 hermes 路线）
```
每实例（profile）:
  - 独立 auth.json：每个用到的 provider 都有本地条目；全局根 auth.json 留空
  - 独立 .env：显式覆盖所有端口；防 update backfill 检查
  - terminal.home_mode: profile（并确认 {HERMES_HOME}/home 已存在）
  - terminal.backend: docker|ssh（禁 local——这是强制项）
  - 启动永远显式 -p 或 HERMES_HOME（不信任 active_profile）
部署层（对抗威胁模型时）:
  - 每实例一个 runtime 容器（HERMES_HOME=/opt/data 卷)，或每实例一 OS 用户
监督层:
  - 外层 launcher 校验以上全部配置后才放行启动（自制"strict 门"）
```

定位判断：**profile = runtime 层的状态分区机制，够格做多实例管理；"强隔离"必须是 profile + 强制非 local 后端 + A 类全部拧紧的组合拳；对抗级再加 per-instance runtime 容器化。** 若认为这套"组合拳纪律"维护成本过高，即是转向 pi+controller（controller 全权物化配置，无隐式共享路径）或直接 FastClaw hosted 模式的理由。

---

*本文档所有 file:line 引用均经过第二轮独立 agent 对照源码验证（2026-07-22）。*
