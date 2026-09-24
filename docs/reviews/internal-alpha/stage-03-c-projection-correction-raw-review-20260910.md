# Sole Opus review — raw returned text

[V] Review input SHA: `aaa8551ff2e7759530a0b2c3e9913a4ad5d52e9c4aedef151835aa7bbe1e840b`.
[V] Original reviewer language preserved verbatim for audit; analysis/dispositions are in the English receipt.

Boss，独立高强度对抗性审查已完成（只读：仅 Read/Grep/Glob，无子代理、无 Bash、无写入、无第二模型）。

---

# 一、发现（按 P0/P1/P2/P3）

## P0

### P0-1　九路径清单不完整：新增三个 `src/` 文件必然打破冻结的 Stage-1 表面清点门禁，且该门禁正是本包自己要求重跑的

**位置**
- 清单：packet `164-174`（尤其 `170-172` 三个 `ABSENT → 新增`）
- 被打破的冻结断言：`skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-surface.test.ts:182,183`（`inventory.length===242`、`retained.length===165`）、`:171-172`（`tsconfig.exclude` 深比较 + `length===77`）、`:187-199`（retained → excluded 导入边为空）、`:214-221`（程序集合等式）、`:227-231`（程序不得触达 excluded）
- 未被修改的根工程：`skeleton/runtime/tsconfig.json:19-97`（77 条 exclude，与 `tsconfig.stages-03-04.json:3-32` 的 28 条 include 精确互为镜像）

**反例（精确算术，已核实）**
当前 `skeleton/runtime/src/**` 下 `.ts` 239 个 + `.tsx` 3 个 = **242**，与 `:182` 完全吻合；`242-77=165`，与 `:183` 完全吻合。本包新增三个文件后 inventory=**245**、retained=**168** → `:182`、`:183` 确定性失败。

且新增文件是 *retained*（未进 `tsconfig.json` exclude），其相对导入直接指向 excluded 文件，`:199` 亦确定性失败，至少包含：
- packet `548`：`src/deployment-binding-v4-real-parents.test.ts` → `./deployment-binding-v4-authority.ts`（`tsconfig.json:78` excluded）
- packet `706-708`：`…real-parents-test-support.ts` → `./deployment-binding-authority-v4-schema.ts`（`:79`）、`./deployment-binding-v4.ts`（`:72`）、`./platform/canonical-final-v12-model-profile.ts`（`:69`）
- packet `889-893`：`platform/deployment-binding-v4-real-r-test-support.ts` → `./registry-agent-configuration-v12-operations.ts`（`:50`）、`./registry-agent-assets-v12-operations.ts`（`:48`）

**影响**　packet `104` 明确要求重跑「Stage-1 29-test aggregate」。该门禁在应用后必然 RED（≥5 处独立断言），按 Decision #57「rerun of every affected earlier gate before the descendant change」，这是**阻断性**的；而本包既未预测该失败，也未选择处置方式。副作用还包括：根工程从此把 `registry-agent-configuration-v12-operations.ts`（2,986 行，目前**两个 tsconfig 工程都未纳入**）等 Stage-2 owner 传递性拉进类型检查范围。

**严重度**　P0（阻断应用）。

**最小修复（二选一，需 Boss 定夺，因为两者都超出九路径）**
1. 推荐：清单扩到 **11 路径**——(a) `skeleton/runtime/tsconfig.json` exclude 末尾**按同序**追加这三条；(b) `registry-admin-policy-v12-stage-1-surface.test.ts` 同步 `EXPECTED_EXCLUDED_PATHS`（+3，同序）、`:172` 77→80、`:182` 242→245；`:183` 的 165 **保持不变**（245-80=165），`:199/:214-231` 随之自动恢复。此举是对 Stage-1 表面清点的显式 supersession，须在本包中写明。
2. 或：不新增任何文件（把三份新内容并入两个**已在 exclude 内**的被替换测试文件），清单缩回四路径。但两份测试需共享 `setup`，会导致重复或跨 `.test.ts` 导入，可读性差；不推荐。

> 注：任何「新增/删除 `src/**` 文件」的方案都逃不掉 `:182`，因此这不是可以靠改目录位置绕开的问题。

---

## P1

### P1-1　`final-v12-active-position-manifest.ts` 的 `source_sha256` 变陈旧，`stage-04-material` 确定性失败，本包未预测该失败也未指派处置

**位置**　`skeleton/runtime/src/platform/final-v12-active-position-manifest.ts:101-102`（写死 `655c1f75…`、`5b04de0d…`，与 packet `166-167` 的 preimage **完全相同**）；断言在 `final-v12-active-position-manifest.test.ts:37`（`position.source_sha256 === sha256File(module_path)`）；槽位映射 `…manifest.ts:64-67` → 受影响 **4 个槽位**：`A_BINDING_SCHEMA`、`A_DATABASE_PORT`、`A_FILE_PORT`、`A_REPAIR_PORT`。

**反例**　应用两份生产 postimage 后，文件真实哈希变为 `fb2dcb9c…`／`7166c6c0…`，`:37` 立刻 RED。

**影响**　packet `57-59` 只说「Stage 4 随后再生 A_LOCAL source closure」，`108` 只说 Stage-4 诊断测试「仅作回归检查」——都没有说明该门禁**会失败**、失败点在哪、失败是否被接受。这正是 core-principles §10「A green happy path is not boundary evidence」的反面：一个已知必红的门禁被含糊地留在重跑清单里。

**严重度**　P1。

**最小修复**　在 packet 的应用顺序第 4 步写明：`npm run stage-04-material` 将在 `final-v12-active-position-manifest.test.ts:37` 因上述 4 个槽位的两条陈旧哈希失败，这是**预期的、已命名的**失败；并二选一并写死：(a) 保持 Decision #60「不施加 Stage-4 postimage」边界，把哈希再生显式移交给已授权的 Stage-4 annex，并在纠正完成回执中登记该 RED；或 (b) 把 `final-v12-active-position-manifest.ts:101-102` 作为额外路径纳入清单（仅改两条哈希常量）。我倾向 (a)，因为它不触碰 Stage-4 边界。

### P1-2　被本次纠正**首次打通**的发布路径缺少活规范强制的「ACTIVE Agent/Session + 当前封存 C」复核，且该缺口未列入保留限制

**位置**　写入器 postimage packet `384-419`；保留限制段 packet `71-74`；活规范 `docs/specs/route-turn-authority.md:3854-3856`（"Authority verifies … current Agent status/config, current Session status, and every referenced committed immutable product row before insert and again on read"）与 `:3881-3882`（"requires every Agent and Session still ACTIVE and every Agent current sealed C still exact"）。

**反例**　对一个 `platform_agents.status='INACTIVE'`／`platform_sessions.status` 非 ACTIVE 的 Session，或对该 Agent 的**非当前** `config_version`（旧版本行仍在 `platform_agent_config_versions` 中），`beginBindingPublication` 仍会全绿提交：FK 只证明「行存在」，`assertMembers`/`readStored` 只做投影自洽比较，全流程无一处读 `status` 或 `platform_agents.current_config_version`。

**影响**　这不是普通遗漏：在 preimage 下任何非空发布都因域矛盾必败（gap 文档 `40-59`），该缺口是**休眠**的；本纠正把它变成**活的**。而 packet `71-74` 的 `[U]` 清单只列了 P model-client、restore UUID、service/deployment-epoch policy、并发未知 COMMIT、Stage-4 parents、later operational APIs——**没有**这一条。读者会据此误判 A-local 发布器已达规范。

**严重度**　P1（虚假完整性，非功能崩溃）。

**最小修复**　在 packet `71-74` 增加一句显式保留限制：A-local 写入器目前**不**复核 Agent/Session 的 ACTIVE 状态与「当前封存 C」，仅依赖 R 的存在性 FK；引用 `route-turn-authority.md:3854-3856, 3881-3882`，并指名该义务的后续 owner（Stage 6 publisher / Stage 9 lifecycle）。不建议在本有界纠正中实现它（那是材料范围扩张）。

### P1-3　端口从不校验调用方连接的 FK 强制状态；`better-sqlite3` 默认 `foreign_keys=OFF`，本纠正修好的那条 C 边可被静默停用，且无任何反向控制

**位置**　私有构造输入 packet `292-308`；`beginBindingPublication` 入口 packet `384-390`（只有 `ensureOpen` 与结构校验）；测试端在 packet `715`（`SAFE`）、`822`、`474` 统一预设了 `foreign_keys=ON`，因此**所有**正/负控制都跑在 FK 已开的连接上。

**反例**　`createALocalDatabasePublicationPort({exec, prepare, close})` 包一个未执行 `PRAGMA foreign_keys=ON` 的 `better-sqlite3` 连接（该驱动默认关闭），发布一批 `configuration_digest/resolved_bundle_digest` 在 R 中根本不存在的成员：18 列 CHECK 全过、`assertMembers` 全过（它比较的是同一批派生值）、父行 seal 全过、`PUBLISHED` 返回并提交。整条「C 必须 FK 可寻址」的不变量——也就是本纠正存在的唯一理由——就此归零，且现有 12 个测试无一能发现。

**影响**　Stage 5/6 才拥有生产 opener，本包不得引入第二 opener；但正因如此，端口自身没有任何结构性保证。core-principles §7「Isolation controls are structural」的同构要求：不变量不能靠「调用方记得设 pragma」。

**严重度**　P1。

**最小修复**　在 `createALocalDatabasePublicationPort` 首次使用时（或工厂内）执行一次只读的 `PRAGMA foreign_keys`，非 1 即 `throw authority("UNAVAILABLE", …)`；再加一个两驱动负控制：FK 关闭时发布必须失败且零 DML。这**不是** opener/minter/provider（不打开、不选择、不配置任何连接），不扩张材料范围。

---

## P2

### P2-1　`PUBLISHED` 路径在 COMMIT 前从不回读比较**父行**，与本包自称的「双向」比较不对称

**位置**　packet `414-419`：`assertMembers`（成员，父行诞生前）→ `INSERT … fleet_deployment_bindings` → 指针 CAS → `COMMIT`；而 `ALREADY_ACTIVE` 分支 packet `404` 反而调用了完整的 `readStored`。

**反例**　父行 17 列中，只有成员侧被写后校验；父行的 `canonical_payload_bytes/envelope_bytes/scope_id/…/declared_member_count` 在提交前从未被读回比较。故障注入测试 packet `655-672` 也只覆盖成员 INSERT。

**严重度**　P2（STRICT 表 + 明确绑定使实际风险低，但完整性主张与实现不符）。

**最小修复**　在父行 INSERT 之后、指针 CAS 之前插入一次 `readStored(database, binding.bindingId)`（该函数已存在且已在另一分支使用），并在 packet `655` 那个测试里补一条父列故障注入的正控制。

### P2-2　应用层指针 UPDATE 与活规范「不存在独立的应用指针更新语句」直接冲突（前置存在，本次被重新冻结却未披露）

**位置**　packet `416`（`UPDATE platform_authority_state SET active_binding_id … WHERE singleton=1 AND next_binding_publication_epoch=?`）对 `docs/specs/route-turn-authority.md:3894-3896`：「the row's `AFTER INSERT` trigger atomically moves the pointer to that triple and increments the singleton counter. **No separate application pointer-update statement or activation table exists**」。preimage `skeleton/runtime/src/deployment-binding-v4-authority.ts:63` 同样如此，故**非本次引入**。

**影响**　AGENTS.md 要求「文档冲突时不得沉默择便，须暴露漂移」。本包重新冻结这两个 owner 却未提及此漂移；未来 Stage 6/9 会面对「规范说触发器、实现是应用语句」的二义。

**严重度**　P2（前置漂移，非本纠正阻断项）。

**最小修复**　在 packet 的「Exact supersession and retained limits」段加一句：确认该差异为前置 Stage-3 事实、本纠正不予改变，并指名由 Stage-6 publisher 关闭或由规范修订对齐（择一并写明）。

### P2-3　同一份 postimage 文件内仍有两个未闭合的替换域（前置存在），与 Decision #45 的全局替换闭合条件不符

**位置**　packet `224-236`（`local_workspace_restore_operations`：PK + `UNIQUE (expected_deployment_epoch)`）与 `237-244`（`platform_authority_state`：`singleton` PK）；触发器清单 packet `245-256`：前者只有 `initial_state/immutable/retained/epoch_cas`，**无 `BEFORE INSERT` no-replace**；后者**既无 no-replace 也无 `BEFORE DELETE` 保留守卫**。对照 Decision #45（`docs/decisions.md:4427-4440`）：「Every new primary, UNIQUE, partial-UNIQUE, or rowid conflict domain has a `BEFORE INSERT` no-replace predicate … Mandatory `recursive_triggers = ON` remains connection policy, **not the history defense**」。

**反例**　`recursive_triggers=OFF` 时，`INSERT OR REPLACE INTO local_workspace_restore_operations …`（同 `expected_deployment_epoch`）会静默删旧插新并重跑 epoch CAS；`INSERT OR REPLACE INTO platform_authority_state SELECT …` 可绕过 CAS 改写活动绑定指针与 deployment epoch。新测试 packet `674-688` 只覆盖两张 fleet 表。

**影响**　这是**前置冻结缺口**（preimage `deployment-binding-authority-v4-schema.ts:44-76` 完全相同），不是本纠正引入。但本包恰恰是以「补全成员 no-replace 三个 UNIQUE 域」为第 2 项，读者会推定同文件其余域也已闭合。

**严重度**　P2（前置；不阻断本纠正，但必须显式登记，不得沉默重新冻结）。

**最小修复**　在保留限制段点名这两个域仍未闭合、归属哪个后续 Stage；**不要**在本包内顺手补触发器（那会扩张材料范围并改变对象计数 16 与 packet `479` 的断言）。

---

## P3（九项，合并列出）

1. **未使用导入/常量**：`platform/deployment-binding-v4-real-r-test-support.ts` 中 `test`（packet `879`，值导入却从未调用，使 `src/platform/` 下的模块无谓拉入测试运行器）、`constants`（`880`）、`canonicalSkillVersionV2`/`canonicalToolManifestV2`（`885-886`）、`RegistryWriterErrorCodeV12`（`914`）全部未使用；`deployment-binding-v4-real-parents-test-support.ts:713`（packet）的 `EMPTY` 常量未使用。修复：`import { type TestContext } from "node:test";` 并删去其余四项与死常量。（`tsconfig` 未开 `noUnusedLocals`，故不致编译失败。）对照先例 `registry-admin-policy-v12-mainline-test-support.ts` 并不导入 `node:test`。
2. **拷贝了用不到的 harness 选项**：packet `1453-1462` 的 8 个 `HarnessOptions` 字段在本纠正中无一被使用。
3. **父列半程断言过弱**：packet `640` 用 `error => error instanceof Error`，而成员半程（packet `626`）用的是 `/projection mismatch/`。修复：父列同样断言 `/projection mismatch: <field>/`，`canonical_envelope_bytes` 单列为解析失败。
4. **`member_ordinal` 绑定的是 `member.slot_ordinal` 而非循环下标**（packet `412`）。目前安全，仅因 `deployment-binding-v4.ts:164` 强制 `slot_ordinal === index`；但该不变量在远处，且 PK 与第二 UNIQUE 因此恒等。修复：`forEach((member,index)=>…)` 用 `index` 绑定 `member_ordinal`。
5. **丢失了发布后指针/epoch 的显式断言**（preimage `deployment-binding-v4-authority.test.ts:34-35` 有，postimage 只剩间接证明）。建议补一行 `active_binding_* === activePointer && next_binding_publication_epoch === epoch+1`。
6. **空库 `PRAGMA foreign_key_check`**（packet `489`）被放在「complete real-parent schema」测试里，正是 gap 文档 `36-38` 判定「不能替代已提交非空正控制」的那类弱证据；建议加注释说明其只覆盖 schema 层。
7. **`docs/specs/route-turn-authority.md` 未被列入冻结输入**（packet `136-159`），而 `:472-473` 恰恰是判定「两个 digest 组件都是裸 64-hex、由编解码器在边界做唯一一次前缀转换」的活规范依据。建议 pin 该文件并引用该行——它显著加强本纠正方向的正当性。
8. **约 710 行 Stage-2 harness 被整份复制**（packet `873-1583`），与 `registry-agent-configuration-v12-operations.test.ts:44-…` 并存且无漂移防护。建议在完成回执中记录被复制源文件的精确 SHA（`5117fdc5…`）。
9. **schema 测试不再断言「无额外已安装对象」**：旧测试按名称模式枚举 `sqlite_master`（preimage `deployment-binding-authority-v4-schema.test.ts:22-26`），新测试只按声明数组逐条比对（packet `479-484`），意外多装的对象不会被发现。

---

# 二、我攻击过但判定**成立**的部分（请勿重复讨论）

- **域方向正确**：成员改为裸 64-hex 与冻结 R 完全一致（`registry-configuration-c-v12-schema.ts:92,100` 的 `bareSha256CheckSql`，五列 UNIQUE 在 `:107-110`，FK 可解析），并与活规范 `route-turn-authority.md:472-473` 一致。这是修复漂移，不是新设计。
- **C-digest 转换**：`fullToBareSha256V4`（`deployment-binding-v4.ts:218-221`）严格正则，写入两列均转换；读路径**不做**反向规范化，canonical bytes 保持唯一内容权威——符合 `falsified.md:846-854`。
- **成员两向比较完备**：18 列全覆盖（packet `342-351`），文本列一律 `CAST(… AS BLOB)` 做原始字节比较（packet `310-320`），数值列强制 `Number.isSafeInteger` 精确相等；`{...row}` 在两侧展开，规避了 node:sqlite null-prototype 与 `deepStrictEqual` 原型比较的陷阱（packet `576`）。
- **FK 时序**：packet `581-611` 是真正的正/负控制——5 列 C FK 与 Session FK 立即失败、绑定父 FK 延迟到 COMMIT（`foreign_key_check` 仅 1 条、`parent === fleet_deployment_bindings`、`COMMIT` 抛错）。
- **BEGIN 归属**：`started` 标志（packet `388,421,428-436`）正确，且 packet `530-536` 的测试通过「外层 `ROLLBACK` 必须仍能成功」间接证明未被吞掉。
- **no-replace 与迟到成员**：新守卫覆盖三个 UNIQUE 域 + 已封父（packet `245`），`674-688` 的迟到成员用的是「PK/slot/session 三域都不冲突」的行，唯一 abort 原因只能是已封父守卫——是诚实的正控制（BEFORE INSERT 触发器先于立即 FK 检查触发）。
- **回滚/重放**：packet `644-653`（第二成员 FK 失败 → 零行、epoch 不前进、精确重试成功）与 `655-672`（父封前投影不符 → 零行 + 错误 C 重放失败 + 原绑定字节不变）都成立。
- **测试真实性**：`unbacked` 用例在假父行里**同时**塞入 `canonical_envelope_bytes` 与 preimage 才读的 `envelopeBytes` 别名（packet `563-564`），使 RED 原因确实是「缺成员校验」而非「缺列」——诚实。
- **驱动互不强转**：`Pick<DatabaseSync,"exec">` 与内联适配器取代了 preimage 的 `as unknown as DatabaseSync`（preimage 测试 `:35`）；`@types/node` 的 `StatementSync.get/all` 返回 `Record<string, SQLOutputValue>`，结构上可赋给 `BindingDatabase`，类型可通过。
- **未越界到 Stage-4/8/9**：全部新表/新行仅涉及 Stage-1/2 的 R 关系与 P owner；无 mutations / interaction events / navigation / route_scopes / candidates / rotate / drain；无 opener、minter、configured provider、partial publisher、fixture 父表、重复物理 owner。`stage-03-owner-boundary.test.ts:10-37` 三条断言在 postimage 下全部继续成立（新写入器已不再 import `node:sqlite`）。
- **幂等重试语义未被新增的 `readStored` 破坏**：它不比较 `created_by/trace/reason/epoch/at_ms`，符合 `route-turn-authority.md:3884-3888`。

---

# 三、范围与完整性判定

- **是否闭合已复现的缺口？** 材料方向上**是**：域矛盾消除、写入器做唯一一次严格转换、双向原始字节比较建立、no-replace 三域闭合、并首次给出「真实 R/P 父 + 同一 Agent 两个 Session + 两驱动」的**已提交非空**正控制。这正是 gap 文档 §4 推荐的最小解，且与活规范一致。
- **是否扩张到未批准的 Stage-4/8/9 行为？** **否**（见上）。材料范围克制。
- **能否按当前九路径清单应用？** **否**。P0-1 使 Boss 自己要求重跑的 Stage-1 聚合门禁确定性 RED，P1-1 使 `stage-04-material` 确定性 RED；清单必须先修正/显式处置。
- **总判定：NOT PASS。** 本包需先做本地机械修复（P0-1 的清单与门禁处置、P1-1 的预期失败声明、P1-2/P1-3 的披露或最小加固、P2 的三条显式登记、P3 清理），然后由 Boss 对**修复后的整包最终 SHA** 作确认。修复后的字节未经外部复审，不得被表述为零发现的外部 PASS。

**计数：P0:1　P1:3　P2:3　P3:9（合计 16）。**

---

# 四、阅读与验证声明

- **九份字面 postimage 全部完整读毕**：schema（packet `180-262`）、writer（`268-444`）、schema test（`450-498`）、authority test（`504-538`）、real-parents test（`544-690`）、parents test-support（`696-867`）、real-R test-support（`873-1584`）、`package.json`（`1590-1669`）、`tsconfig.stages-03-04.json`（`1675-1713`）。packet 全文 1–1713 行逐段读毕；保留副本 `docs/reviews/internal-alpha/stage-03-c-projection-correction-reviewed-input-20260910.md` 已抽样核对尾部一致。
- **无法验证项（须由 Boss/后续步骤补）**：SHA-256、LF/字节计数、以及 `/tmp/agent-platform-stage3-c-correction-20260910/{red,runtime}` 的实际内容与运行结果——这些都需要执行外壳命令或哈希，本次审查按指令未执行任何命令。我评审的是 packet 内的字面字节。仓库 runtime 我按 PREIMAGE 对待，并已核实两份生产 preimage 的实际形态（71 字节成员域、缺两条 EXISTS 的 no-replace、`DatabaseSync` 型工厂输入）与清单 preimage 行描述一致。
- **前置/冻结限制与本纠正阻断项的区分**：P2-2、P2-3 明确标注为**前置 Stage-3 事实**（preimage 同形），仅要求显式登记；P1-2 虽亦源自 preimage，但因本纠正首次打通该路径而**由休眠转为活缺口**，故按本纠正的披露义务计入 P1。P1-1 中 `A_FILE_PORT`/`A_REPAIR_PORT` 映射到 `deployment-binding-v4-authority.ts` 本身是 Decision #59 已承认的 Stage-4 诊断清单错误，非本纠正引入。
- 本回复不构成、也不能构成任何应用授权；Boss 对修复后整包精确 SHA 的确认仍是唯一门禁。我未写入任何文件（含计划文件），未运行任何命令，未请求第二模型。
