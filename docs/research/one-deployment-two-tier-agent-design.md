# 单部署双层 Agent 架构设计 v5（诚实版）

> 目标：**一个部署**同时运行多个**个人 agent**（一人一个、互相隔离、用个人权限）和多个**团队 agent**（多人共用、不做按人权限特殊处理），相互无干扰、无安全问题。
> 前作：[pi/hermes 隔离分析](agent-instance-isolation-analysis.md)、[FastClaw 解析](fastclaw-two-tier-isolation-analysis.md)。
> 状态：**v5**。v4 的核心机制（managed scope 策略层）被对抗审查以**实际执行**推翻；网络与 UID 两条结论在你这台机器上实测为假。本版按"什么边界真实存在"重写。

---

## TL;DR

**方向不变：一实例一容器、runtime 原样不改。但必须诚实地缩小对"隔离"的承诺范围。**

### ✅ 真实存在的边界（攻击后仍站得住）
- **容器的 mount namespace**：兄弟实例的卷没挂进来，跨实例读文件确实不可能。这是整套设计**唯一**的硬边界。
- **`/resume`、`/sessions` 的越权防护**：实测 fail-closed，无默认放行。
- **managed scope 的合并语义**：深合并、按叶子键、不误伤同级配置、每轮重读——作为**正确性**机制可靠。

### ❌ 被推翻的（v4 写错了）
| v4 的说法 | 实测结果 |
|---|---|
| managed scope 让 agent 改不掉自己的配置 | **假**。agent 往自己 HOME 的 `.env` 写一行 `HERMES_MANAGED_DIR=...` 即可重定向策略目录，且反向拿到最高优先级配置层（提权）。上游文档自己写明 v1 不是"agent 无法逃逸的边界" |
| 冻结工具集能挡住注入 | **假**。`disabled_toolsets` 只过滤 schema，`registry.dispatch` 无 allowlist——诱导模型直接喊出被禁工具名即可执行 |
| 每实例不同 UID = 宿主级 DAC 分离 | **在你的机器上假**。OrbStack 的 mac 侧镜像目录让普通桌面用户（uid 501，无 sudo）读出了容器内 `0600 uid=10000` 的文件 |
| `network_mode: ""` + 独立网络 = 网络隔离 | **在你的机器上假**。已复现跨网络泄漏；且"不发布端口"的兜底也无效——泄漏走的是容器真实 IP，与是否 publish 无关 |
| §0 的 iptables 门禁能检出上述问题 | **假**。macOS 根本没有 iptables，两条命令都静默通过——然后几秒后就复现了泄漏 |

### 🔑 由此得到的正确心智模型
1. **容器只保证"跨实例的文件隔离"**。网络维度取决于宿主 docker 配置（你当前是**失效**状态）。
2. **团队 agent 内部没有、也无法通过配置获得按人隔离**——但这恰好符合你"不做按人权限特殊处理"的要求。正确做法不是分区，而是**限定服务身份的权限范围**。
3. **一切基于 config 的冻结都是防手滑，不是防注入**。安全论证必须落在容器和"给 agent 什么凭证"上。

---

## 〇、必须先回答的三个决策（v5 新增，其余章节按你的选择分支）

### 决策 1：部署宿主形态 ⚠️ 最高优先级
v4 的 UID 设计隐含假设"每个同事在宿主上都有 OS 账号的 Linux 服务器"，但所有验证是在你的 macOS + OrbStack 上做的，两者结论完全不同：

| | 多人 Linux 服务器 | 单机 macOS + OrbStack（你当前） |
|---|---|---|
| 每人真实宿主 UID | 有意义 | **无意义**（同事没有宿主账号） |
| 宿主 DAC 分离 | 成立 | **不成立**（已实测绕过） |
| 网络隔离 | 修好 `DOCKER-USER` 后成立 | **当前失效**，需修 OrbStack 或换形态 |
| 建议 | 真实个人 UID + bind mount | 每实例一个**专用合成 UID、永不复用**；隔离只靠 mount namespace |

### 决策 2：团队 agent 的能力档位
这是全文最影响可用性的分叉，v4 把它埋在了脚注里：

- **A 档（可强制）**：禁掉 `terminal`/`file`/`code_execution`/`session_search`/`memory`/MCP → 团队 agent 只剩"聊天 + 检索"。策略在**非注入**场景可靠，但很多 domain agent 场景不成立。
- **B 档（保留执行能力）**：策略只防手滑；面对注入时**唯一防线是容器 + 服务身份的权限范围**。

### 决策 3：pi 的去向（见 §7，含一条致命发现）

---

## 一、威胁模型与"边界真实性"对照

- **T1 意外串扰** → 容器解决 ✅
- **T2 实例被注入** → 跨实例：容器解决 ✅（网络维度见决策 1）；**团队 agent 内部：无解** ❌
- **T3 runtime 被攻破** → 容器**部分**缓解（PID 1 是 root、无 userns，逃逸即宿主 root，见 §2.3）

---

## 二、实例边界：容器

### 2.1 UID（按决策 1 分支）
硬约束（已核实）：`--user`/compose `user:` 被**硬拒绝**（`docker/main-wrapper.sh:31-50`）；唯一途径是 `HERMES_UID`/`HERMES_GID`（`stage2-hook.sh:104-110`）；`usermod -u` 无 `-o`，UID 需 1..65534 且不与镜像内用户冲突；因 HOME 即 `/opt/data`，`usermod` 会隐式递归 chown 整卷（5 万文件实测 68ms）。

> ⚠️ `/opt/data` 的 `0700` 是**偶然**来自 debian:13.4 的 `HOME_MODE`，Dockerfile 里没有 chmod；换 bookworm 同一行会得到 755，无警告。自制镜像必须显式 `RUN chmod 700 /opt/data` 并在 CI 断言。

### 2.2 一实例一容器（含与官方推荐的分歧）
仓库文档另有一节推荐"一容器多 profile"，列了六项便利（镜像/缓存单份、内存共享、per-profile s6 监督与退避、per-profile 日志轮转、单目录备份）。**v5 仍选一实例一容器**，理由是威胁模型（每实例不同凭证 + T2）与资源隔离压过便利——但必须**自行补偿**它放弃的东西：日志轮转（§8）、备份（§8）、重启策略、资源限额（§2.4）。

不要拆 gateway/dashboard 成两个容器：官方文档明说"绝不要让两个容器同时指向同一个 `~/.hermes`"（`docker.md:302`），而 shipped compose 自己就违反了；且拆开 PID namespace 会让 dashboard 把运行中 gateway 的 `gateway.pid`/`gateway.lock` **删掉**（`gateway/status.py:1558`）。

> ⚠️ dashboard 的 bind 默认是 **0.0.0.0**，auth gate 按 **bind 地址**触发而非按是否 publish。只设 `HERMES_DASHBOARD=1` 而不设 auth → 服务 **fail-closed 起不来**，s6 finish 返回 125（永不重启），日志只有一行，看起来像"没开"而不是"起失败"。**必须**同时设 `HERMES_DASHBOARD_HOST=127.0.0.1` + 每实例不同的 basic auth 口令。（v4 说"用 docker exec 访问 dashboard"是错的，web UI 不能这么访问；用 `127.0.0.1:<每实例端口>:9119` 发布 + SSH 隧道。）

### 2.3 容器加固基线（v4 完全缺失）
PID 1 是 **root** 的 s6（stage2 必须 root 跑 usermod/chown），且**无 user namespace**——容器内 root = 宿主 UID 0，**一次逃逸即宿主 root、读遍所有实例**。所以加固不是可选项：

```yaml
security_opt: [no-new-privileges:true]
cap_drop: [ALL]          # 按需最小回补
# 不要关闭默认 seccomp
ipc: private
pid: private
tmpfs: [/tmp:rw,noexec,nosuid,nodev,size=256m]
```
**开放决策**：是否启用 daemon 级 `userns-remap`——它与 `HERMES_UID` 直接交互，必须事前定，不能事后加。

### 2.4 资源配额（v4 完全缺失）
仓库建议单实例 2–4GB（带浏览器工具）。无限额时：任一实例跑 Playwright/大编译即可 OOM 宿主连坐所有人；所有命名卷共用同一块盘，一个实例写满 = 全部实例 SQLite 写失败。每实例强制 `mem_limit` / `cpus` / `pids_limit`，卷设大小上限或独立 dataset，宿主磁盘 80% 告警。

---

## 三、网络（按决策 1 分支）

### 3.1 门禁必须是行为测试，不是 iptables 检查
v4 的 iptables 命令在 macOS 上**静默通过**（根本没有 iptables），在 Docker Desktop / rootless / nftables 后端 / Podman 上同样假通过。**正确的门禁是行为测试**：

```bash
docker network create g_a; docker network create g_b
docker run -d --name g_a1 --network g_a alpine sh -c 'while true; do echo CANARY | nc -l -p 9119 -w 2; done'
IP=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' g_a1)
docker run --rm --network g_b alpine nc -w 4 $IP 9119   # 收到 CANARY = 隔离失效
```

**你这台机器：FAIL**（OrbStack 注入 `-A DOCKER-USER -j ACCEPT`，`DOCKER-FORWARD` 0 包）。且这是**宿主全局状态**，OrbStack/Docker 升级、装 Tailscale/VPN 都会重新注入——必须做成**每日 + 每次升级后**的持续断言，不是一次性门禁。

### 3.2 门禁失败时的真实选项（v4 的兜底是错的）
"不发布端口"**无效**：泄漏走容器真实 IP，与 publish 无关；且 §2.2 强制的 dashboard 本身就在容器内监听。`internal: true` 网络也**实测无效**。三个诚实选项：
- (a) 修 `DOCKER-USER`（`iptables -R DOCKER-USER 1 -j RETURN`，持久化，每次重启后重新验证）；
- (b) 每实例独立 VM / 独立宿主；
- (c) **接受跨实例网络可达**，并据此收敛：所有内部监听绑 `127.0.0.1`、不起需要监听的 sidecar、采纳仓库自带的 egress 白名单代理限制外联。

### 3.3 通道端口是**按模式**而非按通道
- 纯出站（安全）：Telegram getUpdates polling、Slack socket mode、Discord gateway WS、Feishu **websocket**（默认）
- 需要入站监听（门禁失败时不安全）：Feishu **webhook** 模式、line、sms、teams、wecom callback、以及 `webhook`/`api_server`/`msgraph_webhook`/`whatsapp_cloud`/`bluebubbles`

### 3.4 host 模式的两个真实故障（佐证必须用 bridge）
- **WhatsApp**：适配器启动时 SIGTERM 掉占用 `127.0.0.1:<bridge_port>`（默认 3000）的**监听进程**（`adapter.py:82-113`）。共享 UID 时实例 B 杀掉实例 A 的 bridge；**不同 UID 时 kill 抛 PermissionError 被静默吞掉，反而是实例 B 自己起不来**——排障时容易误查健康的 A。
- **Signal**：适配器外拨 `127.0.0.1:8080` 的 signal-cli。bridge 模式需 sidecar，且 `SIGNAL_HTTP_URL` **必须与 `SIGNAL_ACCOUNT` 同时设置**才会进 `extra`，否则静默回落到默认地址。

---

## 四、团队 agent 的真实语义（v5 的核心修正）

### 4.1 结论：团队 agent = 单一共享身份 + 单一共享上下文
按人分 session key 在以下事实面前是**装饰性**的（全部已核实）：

| 通道 | 事实 |
|---|---|
| `session_search` | 在核心工具集里、**默认开启**、**零属主校验**：可枚举全部会话、FTS5 全文搜索所有人的消息、按 id 读取任意 transcript；且 `profile=` 参数会扫描**其他 profile** 的 state.db |
| 共享记忆 | `MEMORY.md`/`USER.md` 是 profile 级、**注入进系统提示**——B 说的话自动出现在 A 的上下文里，无需任何工具调用；且 `memory` 工具默认开启 = **任何共用者可写入持久内容进所有人的系统提示**（无归属、无过期的跨用户注入通道） |
| slash 命令 | 门禁默认**关闭**（`enabled = bool(admin_ids)`）。任何共用者可用 `/sethome`（把所有 cron/主动消息重定向到自己的聊天，且持久化）、`/approve always`（永久解除全局危险命令确认）、`/debug`（把系统信息 + 三份日志上传到**公开 pastebin**） |
| MCP | MCP toolset **自动启用**，不受 `disabled_toolsets` 名单影响（需 `no_mcp` 哨兵）——这正是"共用者挥舞完整服务身份"的落点 |

### 4.2 因此：正确的控制点不是分区，是**权限范围**
既然你的要求本就是"不做按人权限特殊处理"，那么正确设计是：

> **团队 agent 的服务身份，只能持有全体共用者都有权访问的数据与凭证。**

这是唯一真实有效的控制。配套的书面声明（上线前必须签字）：
1. 任何共用者可以看到其他共用者对该 agent 说过的一切（session_search + 共享记忆）。
2. 任何共用者可以持久地改变该 agent 对所有人的行为（记忆写入）。
3. 任何共用者以完整服务身份行事，**事后无法归因**是谁驱动的。
4. 敏感/按人隔离的诉求，必须放到**个人 agent**，不能放团队 agent。

### 4.3 团队策略文件（补齐 v4 遗漏，定位为"防手滑"）
```yaml
# 会话分区（默认值是陷阱：thread 默认 false）
group_sessions_per_user: true
thread_sessions_per_user: true
platforms:
  telegram:
    extra:                       # 适配器只读 extra，顶层键不会自动桥接
      group_sessions_per_user: true
      thread_sessions_per_user: true
      group_allow_admin_from: ["<operator-id>"]     # ← 不设则全员可跑所有 slash 命令
      group_user_allowed_commands: ["help","whoami","status","new"]
      group_allowed_chats: ["-100xxx"]              # ← v4 漏了：门禁名单必须在 managed 层
agent:
  disabled_toolsets: [skills, code_execution, delegation, cronjob, computer_use,
                      session_search, memory]       # ← v4 漏了后两个
platform_toolsets:
  telegram: [web, vision, todo, clarify, no_mcp]    # ← no_mcp 哨兵，否则 MCP 工具全部幸存
curator: {enabled: false}
security: {allow_lazy_installs: false, redact_secrets: true}   # ← v4 漏了 redact_secrets
```

---

## 五、配置层的真实能力（managed scope 降级）

**managed scope 是"IT vs 普通用户"的边界，不是"运维 vs agent"的边界**——这是上游自己的 v1 定位，其文档明确把"agent 无法逃逸的硬边界"列为 out of scope。

已实测的两条绕过（agent 只需能写自己的 `~/.hermes/.env`，无需 root）：
1. `HERMES_MANAGED_DIR=<自己的目录>` —— `env_loader.py:313-314` 以 `override=True` 且**无键名白名单**加载用户 `.env`，因此**即使把变量烙进镜像也会被覆盖**；结果不只是关闭策略，而是 agent **拿到最高优先级配置层**（提权）。且 MCP 发现流程运行时会重载 dotenv，**无需重启**。
2. `PYTEST_CURRENT_TEST=x` —— `_under_pytest()` 使 `get_managed_dir()` 对默认 `/etc/hermes` 路径返回 `None`，**静默**全局失效。

**且 managed scope 是 fail-open 的**，三条静默失效路径：目录不存在（挂载写错）、YAML 语法错（只 WARNING 然后 IGNORING）、toolset 名拼错（静默 set 相减）。

→ **结论**：把它用于**正确性**（会话分区、redact_secrets 等易错项），不要把安全论证建在它上面。若要它具备防注入能力，需要一个补丁：在 `env_loader.py:313` 对用户 `.env` 剥离 `HERMES_MANAGED_DIR`/`HERMES_HOME`/`PYTEST_CURRENT_TEST` 后再应用。

**另一条必须知道的**：`disabled_toolsets` **只过滤 schema**，`registry.dispatch`（`tools/registry.py:613-625`）不做任何 allowlist 校验——被诱导的模型直接喊出工具名即可执行。所以"多禁几个工具"并不能把它变成安全边界；真正的修法是在 dispatch 处加会话级 allowlist（上游其他路径已经这么做了，直接路径没做）。

---

## 六、个人 agent tier（v4 的短板，实为高价值目标）

个人 agent 持**本人真实凭证**（邮箱/git/云控制台）、保留**完整工具集**、同样吃不可信输入（邮件、网页、issue、PDF）——被注入后的破坏比团队 agent **更不可逆**。

- **workspace 挂载规则**（v4 完全没讨论，但个人 coding agent 必须要）：只挂本人工作目录；**绝不挂** `~/.ssh`、`~/.aws`、`~/.config`；明确读写 vs 只读。这也让"各实例 Mounts 无重叠"从形式检查变成真正的设计项。
- **最小策略**：即使不冻结工具，也用 managed 层钉住 `security.redact_secrets: true`、`allow_lazy_installs: false`。
- **运维本人的个人 agent 是特例**：运维在 docker 组 = 宿主 root 等价 → 见 §10 残余风险 5。

---

## 七、pi 的去向（含一条会让整套设计归零的发现）

v4 全文零次实质提及 pi，这是决策记录的缺失。而且有一条**致命的**现实问题：

> ⚠️ **宿主上任何持有 docker 访问权的 agent，使本文档的全部隔离归零。** pi 若继续以宿主进程形态跑在运维的 UID 下，它天然能访问 docker socket——一个被注入的 pi 实例可以直接挂载并读取所有 hermes 实例的卷。文档花了一整节论证"绝不能把 docker.sock 挂进容器"，却对一个已经在宿主上、天然握有 docker 的 agent 只字未提。

三选一，必须明确记录：
- **(a) 退役 pi**；
- **(b) 保留但纳入同一边界**：容器化，或至少剥离 docker 访问权 + 独立 OS 用户；
- **(c) 分工**：pi 承担**个人 tier**（`PI_CODING_AGENT_DIR` 单根 + 一进程一实例 + 挂本人 repo，正好贴合 §6 这个 v4 最薄弱的层），hermes 承担**团队 tier**。

---

## 八、运维生命周期（v4 完全缺失）

需要一份 runbook，至少覆盖：

- **开通新人**：谁分配 UID / project name / 卷名 / 端口？必须有**参数登记表**保证唯一性——两份 compose 复制粘贴用了同一个 `HERMES_UID`，隔离测试会**静默通过**（两实例本就是同一身份）。
- **离职**：宿主账号删除后 UID 会被回收，下一个新人拿到同一 UID 即继承前任卷的属主身份 → **UID 永不复用**台账；卷销毁、会话记录保留期。
- **退出团队 agent**：allowlist 必须在 managed 层（§4.3）；且此人历史发言**永久留在**共享会话与共享记忆里——退出流程要写明如何处置。
- **凭证注入与轮换**（v4 自设陷阱：既否定单文件 bind mount，又没给替代方案）：命名卷属主是 `HERMES_UID`，宿主侧不好写，需 `docker run --rm -u 0 -v <vol>:/opt/data alpine` 写入后 chown，或用 docker secret；用 compose `environment:` 会让 key 出现在 `docker inspect`（docker 组可读）。**红线：managed scope 目录只放 config.yaml，绝不放 .env；git 只版本化 config.yaml。**
- **备份与恢复**：`sqlite3 VACUUM INTO` 或停容器冷拷；**季度恢复演练**；⚠️ **备份是隔离的反向通道**——N 个实例的卷备份到同一处 = 所有人的 auth.json/.env/全部会话汇总成一个文件，UID/容器隔离在备份介质上归零，必须单独定义访问控制与加密；恢复旧卷会带回**过期的 OAuth token**，恢复后必须重新认证。
- **升级**：`hermes update` 在容器内**会被主动拒绝**（fail-safe，但会让健康检查脚本报错）；正确路径 `docker pull` + 重建。多实例还需：**钉死 image digest**（shipped compose 用 `latest`，多实例会跑出不同版本）、升级前逐实例卷快照、灰度顺序（个人实例先行 → 团队实例）、schema 迁移不可逆时的回滚判据。
- **日志**（v4 零覆盖）：gateway 同时输出到 `docker logs` 和卷内；`json-file` driver 默认**无上限**会吃满宿主盘；集中式日志聚合会把容器辛苦分开的东西**重新汇总到一个池子**——个人 agent 的隐私对话与团队 agent 同池，必须分池并单列访问控制。每实例设 `logging: max-size/max-file`。
- **从现有安装迁移**：`~/.hermes/profiles/<x>` → 每实例一个卷，`HERMES_HOME` 变更后 state.db 的 cwd 列、cron、skills 搜索路径中的绝对路径需要处理。
- **重启语义**：容器内 boot reconciler 会按 `gateway_state.json` 自动拉起上次 running 的 gateway——"我明明 stop 了它怎么又起来了"是必然遇到的困惑。

---

## 九、验收测试 + 持续断言 + 可观测性

**v4 的测试是一次性上线检查，没有任何运行期可观测性**——"某个实例被攻破了怎么办"连"怎么发现"都没答案。

| # | 测什么 | 关键方法 | 频率 |
|---|---|---|---|
| 0 | 跨容器网络可达（§3.1 行为测试） | 真实 IP + 唯一载荷；**不能用 `nc -z`+DNS**（该运行时有 catch-all 解析器，连不存在的域名都报"可达"） | 每日 + 每次 docker 升级后 |
| 1 | docker socket 不在容器内 | `ls /var/run/docker.sock` | 每日 |
| 2 | 各实例 Mounts 无重叠（含 `/tmp`、workspace） | `docker inspect` 比对 | 每次配置变更 |
| 3 | 命名空间与加固项 | 非 privileged、无 `network_mode: host`、`no-new-privileges`、cap_drop | 每日 |
| 4 | **策略实际生效** | `docker exec <inst> hermes config get agent.disabled_toolsets`；并 **dump 真实工具清单**与预期 allowlist 做 diff（不要"问 agent 有什么工具"——两条过滤路径对错误名字的处理不一致，"没报错"证明不了任何事） | 每次重启后 + 每日 |
| 5 | 会话分区生效 | 两人在同群/同 thread 各说一句，检查会话键 | 上线 + 变更后 |
| 6 | 跨用户读取（团队） | 用户 A 让 agent 搜索历史里 B 说过的特定字符串 | 上线 + 变更后 |
| 7 | 宿主侧越权（仅多人 Linux 有意义） | 以 A 的 UID 读 B 的数据目录；**必须在宿主上跑**，在容器内跑是假通过 | 每日 |

还需要：容器退出/crash loop 告警、磁盘告警、异常外联告警；以及一份 **IR runbook**（`docker pause` 保留内存态 → 卷快照 → 凭证吊销顺序 → 影响范围判定）。

---

## 十、残余风险（必须签字的开放决策）

1. **团队 agent 无内部隔离**：共用者互相可读全部对话、可持久改写彼此的 agent 行为、以完整服务身份行事且**无法归因**。→ 控制点是限定服务身份权限范围（§4.2）。
2. **配置层不防注入**：managed scope 与工具集冻结均可被绕过（§5）。安全论证只能落在容器 + 凭证范围。
3. **网络维度当前失效**（你的机器）：必须选 §3.2 的 (a)/(b)/(c)。
4. **T3 逃逸即宿主 root**：PID 1 是 root 且无 userns。
5. **运维在所有信任边界之内**：docker 组 = 宿主 root 等价，可读所有实例的卷——包括每个人的个人 agent 凭证与全部会话记录。**"个人 agent 互相隔离"对运维不成立。**
6. **宿主上任何有 docker 权限的 agent（如当前形态的 pi）使整套隔离归零**（§7）。

---

## 附：v4 → v5 修订依据

本轮四视角对抗审查，**8 条 critical 全部带实际执行证据**（非推理）：
- managed scope 两条绕过链均实际执行成功，含提权效果验证
- 跨网络泄漏在本机复现；iptables 门禁在本机实测为假通过
- 0600/uid=10000 的文件在 macOS 侧被 uid=501 无 sudo 读出
- `disabled_toolsets` 的 schema-only 性质经 dispatch 链路追踪确认
- `session_search`/记忆写入/slash 命令三条团队内越权路径经代码确认
- 反向确认站得住的：深合并语义、七个键的路由、`/resume` 越权防护、Docker ≥28 链布局

*2026-07-24。所有 file:line 来自本轮及前序独立核实。*
