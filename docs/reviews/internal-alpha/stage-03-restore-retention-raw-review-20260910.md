# Verbatim single Opus review delivery — restore/retention

The reviewer delivered the full verdict in a denied ExitPlanMode argument, then a final text summary. The disabled tool performed no action. Both are preserved below; no private reasoning is included.

## 审查结论
独立对抗性审查（单模型、只读、无子代理）已完成：**NOT PASS — P0:0 / P1:2 / P2:4 / P3:5**，全部为 Decision #62 定义的 ordinary repairs，无新 material design fork。四份 literal postimage 均已逐字读完。

## 建议的最小修复集（供实施者本地验证，不再复审）

**P1-1 单例 rowid 冲突域**（packet L231 / L211 / L1289-1293）
- 将 `platform_authority_state_no_replace` 的 WHEN 改为 `EXISTS (SELECT 1 FROM platform_authority_state)`，与 `sandbox-profile-v1.ts:584`、`canonical-final-v12-model-profile.ts:231` 同形；对象数仍为 23，L499 断言不变。
- 新增 `platform_authority_state_identity_immutable BEFORE UPDATE … WHEN NEW.rowid IS NOT OLD.rowid`（补 Decision #45:4430-4431 的 identity-UPDATE 腿）；对象数 23 → 24，同步更新 L499 与 ledger L52。
- 测试补两条负例：省略 PK 的 INSERT、显式 `singleton = 2` 的 INSERT；L1292 期望改为新触发器消息。

**P1-2 UUID 正控**（packet L198 / L1214-1215）
- `RESTORE_IDS` 中至少一个换成覆盖全部 16 个 hex 字符的 canonical id（如 `01234567-89ab-cdef-0123-456789abcdef`），并走 L1337/L1364 的成功 + epoch CAS 正控路径。

**P2-1 recursion=0 逻辑域覆盖**（packet L1378-1395）
- 在 recursion 参数化块内追加 binding 逻辑域 REPLACE / INSERT OR REPLACE、`publication_epoch` 单点冲撞、member 逻辑冲撞各一条 `unchangedRejection`。

**P2-2 creator epoch**（packet L39-41 / L1323）
- Retained limits 中写明 creator-epoch 精确性为写者事务保证、非 schema 不变量。
- 在 L1323 后追加第三次 restore（epoch → 4）+ `ALREADY_ACTIVE` 重试，断言 `created_deployment_epoch` 仍为 3。

**P2-3 BigInt > 2^53**（packet L396-397）
- 用既有 faulty-port 模式注入 `deploymentEpoch: "9223372036854775806"`，以 `CAST(created_deployment_epoch AS TEXT)` 断言无损落库。

**P2-4 Retained limits 命名**（packet L91-95）
- 扩写为三个具名 spec 对象（`fleet_deployment_binding_publish`、`platform_active_binding_publication_monotonic`、`fleet_deployment_binding_publication_epoch_exact`）+ pointer 列当前无 UPDATE 守卫的后果陈述。

**P3（记录/择机，不阻断）**
- 触发器消息与 spec 的 `offline restore` / `deployment binding` 措辞漂移，记 disposition。
- restore PK 与归因列缺 `typeof(...) = 'text'`，一致性问题。
- `model_profile_digest` 选择器无不变性守卫（与 Decision #46 张力）——**明确 scope 外**，建议记入 Stage-6 前置清单。
- `retainedSnapshot` 增加一次物理 rowid 快照。
- 记录两个 BEFORE INSERT 触发器相对次序未定（当前无测试依赖）。

## 实施后需重跑的门（沿用 packet L83-87）
`stage-03-material`（对象数改动后须为 81 或 82，视是否采纳新触发器）、两个 typecheck、Stage-1 29/29、Stage-2 configuration/assets/aggregate reopen 与 publication-contribution 16/16、Registry、SQLite foundation、C/cross-guards、scope/rotate/recovery；保留既定 Stage-4 diagnostic RED（`final-v12-active-position-manifest.ts:101-102` 陈旧 pin、B1 pin、Node row-prototype）。

## 声明
未复算 SHA-256/字节数（只读、无 shell），仅核对 LF 行数与 manifest 一致。未执行 SQLite，故 P1-1 的严重度上界与 L1292 对 CHECK/IPK 等价性的依赖以"必须补引擎证据"陈述，而非已复现的失败。本次修复后的字节不得对外标为 externally re-reviewed PASS。

I'll start by reading the foundational documents. Per your instruction, this is read-only and single-agent — no subagents, no shell, no second model.

Now the core artifact — the complete literal packet.

Now let me verify the frozen preimages in the repository and the surrounding gates.

Boss，独立对抗性审查已完成（只读；未运行 shell、未起子代理、未用第二模型）。

## 阅读确认

完整读取 `docs/research/stage-03-restore-retention-literal-packet-20260910.md` 全 1756 行，**四份 literal postimage 全部逐字读完**：

| Postimage | 包内行范围 | 内容行数 | manifest 声明 |
|---|---|---:|---:|
| `src/deployment-binding-authority-v4-schema.ts` | 154–241 | 88 | 88 ✓ |
| `src/deployment-binding-v4-authority.ts` | 249–434 | 186 | 186 ✓ |
| `src/deployment-binding-authority-v4-schema.test.ts` | 442–523 | 82 | 82 ✓ |
| `src/deployment-binding-v4-authority.test.ts` | 531–1755 | 1225 | 1225 ✓ |

另读完 AGENTS.md、core-principles.md 全文，Decisions #45/#57–#62，`durable-store.md:261-269`，`route-turn-authority.md:2640-2726 / 3840-4069`，仓库冻结 PREIMAGE `deployment-binding-authority-v4-schema.ts`（16 对象，畸形 UUID GLOB 已实证）、历史 `deployment-binding-authority-schema-v12.ts`、`sandbox-profile-v1.ts:584`、`canonical-final-v12-model-profile.ts:231`、`package.json:37`、`stage-03-owner-boundary.test.ts`、`stage-03-intended-red.test.ts`、`final-v12-active-position-manifest.ts:101-102`。

**80/80 算术核对通过**（不是空口）：改后两文件展开为 6 + 58 = 64，其余六个 `stage-03-material` 文件 16 个 `test()` 调用点，合计 80。16→23 对象、七个新触发器亦与 PREIMAGE 逐条对得上。

无法验证之处（诚实声明）：只读、无 shell，故 SHA-256 与字节数未复算（仅核对 LF 行数）；无法执行 SQLite，故下面两处引擎语义结论以"必须补证据"而非"已复现失败"陈述。

---

# P0（0 项）

未发现 P0。

---

# P1（2 项）

## P1-1　单例 `platform_authority_state` 的唯一冲突域是 rowid，却是全包唯一不用显式 rowid 谓词、也无 AFTER INSERT 复核的关系；PK 省略式插入未被测试

**位置**：packet L231（`platform_authority_state_no_replace`）、L211（`singleton INTEGER PRIMARY KEY CHECK (singleton = 1)`）、L27、L52（ledger 第 3 行）、L1289-1293（测试）。

**矛盾点**：packet 自己在 L469 的 inventory 断言 `platform_authority_state: { wr: 0, keys: [] }` —— 即该表**没有任何独立索引，PK 就是 rowid**。另两张历史表因此拿到了 `WHERE rowid = NEW.rowid` + `AFTER INSERT ... WHEN NEW.rowid <= 0` 双重处理（L221/L230/L235/L236），并在 L30-33 明确援引 SQLite "unassigned NEW.rowid 未定义" 且要求每次驱动升级重验。单例面对**同一个物理域**，却改用 `WHERE singleton = NEW.singleton`——即 BEFORE INSERT 中对 IPK 列的 `NEW.<ipk>` 引用——并且没有任何 AFTER INSERT 复核。这是包内自相矛盾的信任边界。

**具体反例（当前 80/80 完全测不到）**：

```sql
-- 单例已存在于 rowid/singleton = 1
INSERT INTO platform_authority_state
  (deployment_epoch, model_profile_digest, active_sandbox_profile_id,
   active_sandbox_profile_digest, updated_at_ms)
VALUES (1, <同一 digest>, <同一 id>, <同一 digest>, 0);
```

列表中既无 `singleton`，也无 `rowid`/`oid`/`_rowid_`。此时：
1. `platform_authority_state_no_replace` 的 `EXISTS (... WHERE singleton = NEW.singleton)`——`NEW.singleton` 正是 packet L30 自己承认"未定义"的未分配 IPK。若为 NULL/-1，谓词为假/NULL，**触发器不触发**；
2. `platform_authority_state_initial_epoch` 通过（epoch = 1）；
3. 行落到自动分配的 rowid 2，唯一剩下的屏障是 `CHECK (singleton = 1)`——对 INTEGER PRIMARY KEY 寄存器求值，而非对已分配 rowid。

若 CHECK 不读已分配 rowid，结果是**两行 `platform_authority_state`**，直接违反 `durable-store.md:266-267`（"reverse/retention triggers reject … singleton deletion/**reinsertion**"）与 ledger L52 的 "singleton no-replace" 声明。测试 L1286-1296 只覆盖 `INSERT/REPLACE/INSERT OR REPLACE`（带 `singleton` 列）、三种 rowid 别名带 `=1`、以及 UPSERT——**恰好漏掉省略 PK 这一支**，也没有 `singleton = 2` 的显式插入负例。

同时这违反 Decision #45（`decisions.md:4430-4431`）："Every new primary, UNIQUE, partial-UNIQUE, or **rowid conflict domain** has a `BEFORE INSERT` no-replace predicate, **unconditional authority-identity UPDATE protection**, and retained DELETE protection." 单例的身份列 UPDATE 保护目前**只有 CHECK**，无触发器；L1292 断言 `UPDATE OR REPLACE ... SET rowid=2` 报 `/CHECK constraint failed/`，等于把 Decision #45 要求的显式守卫替换成对 IPK↔rowid 在 CHECK 中等价性的隐式依赖——而 packet 只对 §3 那一处同类依赖立了"引擎证据 + 每次升级重验"的规矩，这一处没有。

**最小修复**（首选，**新增对象数为 0，inventory 断言 23 不变**）：把 L231 的 WHEN 改为与两个已冻结同类单例属主逐字同形的写法——

```sql
CREATE TRIGGER platform_authority_state_no_replace BEFORE INSERT ON platform_authority_state
WHEN EXISTS (SELECT 1 FROM platform_authority_state)
BEGIN SELECT RAISE(ABORT, 'platform authority singleton replacement is forbidden'); END
```

参见 `sandbox-profile-v1.ts:584`、`canonical-final-v12-model-profile.ts:231` 的同一形状。这一改同时封死省略 PK、显式 `singleton=2`、三种 rowid 别名 REPLACE，且完全不依赖 `NEW.<ipk>` 语义。

**补充修复（补 Decision #45 的 UPDATE 腿，23 → 24）**：
```sql
CREATE TRIGGER platform_authority_state_identity_immutable BEFORE UPDATE ON platform_authority_state
WHEN NEW.rowid IS NOT OLD.rowid
BEGIN SELECT RAISE(ABORT, 'platform authority singleton identity is immutable'); END
```
（BEFORE UPDATE 的 `NEW.rowid` 是良定义的，不落入 L30 的未定义区。）随后把 L1292 的期望改为该触发器消息，并在 L1286-1296 加入省略 PK 与 `singleton=2` 两条负例。

## P1-2　UUID 正控不含十进制数字：把 `[0-9a-f]` 整体改成 `[a-f]`，80/80 仍全绿

**位置**：packet L198（GLOB）、L1214-1215（`RESTORE_IDS` 全部是 `aaaa…`/`bbbb…`/`cccc…`/`dddd…`）、L1330-1334（负例集）。

**问题**：本次修正的第 1 条（L24）就是"用精确小写 8-4-4-4-12 ASCII hex 替换畸形 GLOB"。但四个被接受的 UUID 正控**每一个字符都落在 `a`–`d`**，负例集里也没有任何"含数字的合法 UUID"。因此对该修正的核心工件做一次变异——把 149 处 `[0-9a-f]` 全改为 `[a-f]`——**全部 80 个测试仍然通过**，正控无法证伪。这正是 core-principles §10 "Security and isolation tests require positive controls" 要挡的情况；packet L61-67 声称控制包含 "canonical/invalid UUID"，但可接受域实际未被证明。

**最小修复**：在 `RESTORE_IDS` 中把其中一个（或追加第五个）换成覆盖全部 16 个 hex 字符的 canonical id，例如 `01234567-89ab-cdef-0123-456789abcdef`，并让它走 L1337 / L1364 那条"插入成功 + epoch CAS 前进"的正控路径。零新增测试用例，仅换常量。

---

# P2（4 项）

## P2-1　binding / member 的**逻辑**冲突域在 `recursive_triggers=0` 下完全未测

**位置**：packet L1240-1396（recursion 0/1 参数化块）vs L1744（`INSERT OR REPLACE INTO … SELECT *`，只在 recursion ON 的第三块）、L1386（recursion 循环内的 candidate 刻意用 **distinct logical keys**，只打 rowid 子句）。

recursion=0 的全部意义就是 REPLACE 引发的删除**不会**触发 BEFORE DELETE，因而 BEFORE INSERT no-replace 是唯一防线。restore 表的逻辑域（`restore_operation_id`、`expected_deployment_epoch`）在 L1349-1356 两种 recursion 下都测了 ✓；但 `fleet_deployment_bindings` 的 `binding_id` / `(binding_id,binding_digest)` / `publication_epoch` 三个逻辑域，以及 `fleet_deployment_binding_members` 的三个逻辑域，**只在 recursion=1 下被 REPLACE 攻击过**。packet L61-64 声称 "Native A-local drivers each run recursion 0 and 1 … direct INSERT/REPLACE/INSERT OR REPLACE/UPDATE OR REPLACE/UPSERT"，这一声明目前对 binding/member 逻辑域不成立。

**最小修复**：在 L1378 那个 recursion 内测试的 `port.beginBindingPublication` 之后，追加两条 `unchangedRejection`：一条对既有 binding 行做 `REPLACE`/`INSERT OR REPLACE`（逻辑域全同），一条只在 `publication_epoch` 上冲撞；再对 member 加一条 slot/session 逻辑冲撞。约 6 行。

## P2-2　`created_deployment_epoch` 只有写者约束，无任何 schema 栅栏；"restore 后不重写既有 binding 行"无测试

**位置**：packet L39-41、L379/L396/L404（写者读 `CAST(deployment_epoch AS TEXT)` → BigInt → 绑定）、L1322-1323（唯一正控）。

schema 侧 `created_deployment_epoch` 仅有 `> 0`（L193），与单例当前 epoch 无任何触发器耦合；一次 raw INSERT 可以写入任意 epoch 的 creator 归因。与之对比，spec 对同族的 `publication_epoch` 明确要求 `fleet_deployment_binding_publication_epoch_exact`（`route-turn-authority.md:4007-4013`）。另外 packet L41 的断言 "Retained binding rows are not rewritten after restore" 在测试里没有对应用例：L1639 的 `ALREADY_ACTIVE` 重试发生在**没有**插入 restore 的路径上，L1322 发布之后也没有再做重试。

**最小修复（两条，皆便宜）**：
1. 在 packet L89-95 的 "Retained limits" 中显式记录：creator-epoch 精确性由写者事务保证，**不是** schema 不变量——避免把写者行为读成已证的数据库授权（这是最小修复；加触发器属于新设计分叉，不在 #62 授权内）。
2. 在 L1298 那个测试 L1323 之后追加：再插入 `restoreRow(..., RESTORE_IDS[2], 3)` 使 epoch 变 4，然后以已发布 pointer 重调 `beginBindingPublication`，断言 `ALREADY_ACTIVE` 且 `created_deployment_epoch` 仍为 3。这直接证明 L41 并与 `route-turn-authority.md:3886` 对齐。

## P2-3　BigInt 无损路径的 > 2^53 分支未被任何测试触达

**位置**：packet L40-41、L396-397。

写者的 `CAST(... AS TEXT)` → `BigInt` 设计是正确的（避免了 `rowNumber` 的 `Number.isSafeInteger` 拒绝），且两驱动的 BigInt **绑定**确实被 epoch 1–3 覆盖到了。但由于 `platform_authority_state_initial_epoch` 强制从 1 出生、且 epoch 只能 +1 前进，测试在结构上永远到不了 2^53 之上，所以"lossless … for SQLite's positive signed-64-bit range"这句无证据。

**最小修复**：复用文件里已经反复使用的 faulty-port 模式（L1251/L1570/L1617），拦截单例 SELECT 使其返回 `deploymentEpoch: "9223372036854775806"`，再以 `SELECT CAST(created_deployment_epoch AS TEXT)` 断言原样落库。一个测试，不改产品源。

## P2-4　"Retained limits" 对遗漏的三个 spec 发布触发器命名不足，读起来比实情乐观

**位置**：packet L91-95 只说 "trigger-owned binding pointer remain separate Stage-6 prerequisites"。

spec 实际留在 Stage 6 的是**三个具名对象**：`fleet_deployment_binding_publish`（`route-turn-authority.md:4041-4052`）、`platform_active_binding_publication_monotonic`（4015-4039）、`fleet_deployment_binding_publication_epoch_exact`（4007-4013）。三者缺席的合并后果需要写明：本切片下 `platform_authority_state` 的 pointer 列**没有任何 UPDATE 守卫**，因此持有 raw SQL 的行为者可以插入任意 `publication_epoch` 的 binding 行并直接改写 active pointer；当前只有应用层 CAS（L406-407）拦得住。这不是本次修正引入的缺陷（历史属主 `deployment-binding-authority-schema-v12.ts:225-278` 有、fresh v4 属主从未有过），但按 core-principles §10 不该被概括成一句"pointer trigger"。

**最小修复**：把 L91-95 那段扩写为三个对象名 + 上述一句后果陈述。纯文档。

---

# P3（5 项）

1. **触发器消息与 spec 漂移**（先存在，非本次引入）：postimage 用 `'restore deployment epoch CAS lost'` / `'restore operation is immutable'` / `'restore operation is retained'` / `'binding is immutable'` / `'binding is retained'`（packet L226-228、L222-223），spec 与历史属主用 `'offline restore …'` / `'deployment binding …'`（`route-turn-authority.md:3990/3995/3998/4002/4005`）。测试正则（如 L1360 的 `/immutable/`、L1363 的 `/retained/`）两边都过，属纯文档/字面漂移。建议在 spec 或 packet manifest 里记一笔 disposition，别留成静默 drift。
2. **`restore_operation_id` 及归因列缺 `typeof(...) = 'text'`**：`binding_id`（L180）与 member `binding_digest`（L160）有 `typeof` 前置检查，restore 的 PK 与 `service_principal_id`/`trace_id`/`reason` 没有（L198-201）。当前 GLOB + 36 字节长度事实上排除了非文本值，是一致性而非漏洞。
3. **`model_profile_digest` 选择器无不变性守卫**：`platform_authority_sandbox_profile_selector_immutable`（L229）保护 sandbox 选择器，`model_profile_digest` 无对应守卫，可在不改 deployment epoch 的情况下被 UPDATE 到另一个已存在的 profile digest——与 Decision #46（`decisions.md:4489-4494`，"A changed profile requires … a new deployment epoch"）存在张力。**明确属于本次 scope 之外**（scope 是 UUID/PK/UNIQUE/rowid/单例保留/restore epoch），按要求诚实标出，建议记入 Stage-6 前置清单而非在此修。
4. **`retainedSnapshot`（L1228-1232）用 `SELECT *`，不含物理 rowid**：故 "old bytes preserved" 严格说是**逻辑**字节；packet L66-67 已诚实自述"preserve logical old bytes"，但 L462 那个 inventory 测试可以顺手加一次 rowid 快照，让物理域也有回归证据。
5. **两个 BEFORE INSERT 触发器相对次序未定**：`platform_authority_state_no_replace`（L231）与 `..._initial_epoch`（L233）在"已有单例且 epoch≠1"时哪条先报未定义。目前没有测试依赖它（L1287 的行 epoch=1，L1241 表为空），故只是潜在脆弱点。packet L38 的"无递归次序依赖"结论对 AFTER 组是成立的，我按 RAISE(ABORT) 的语句级回滚语义复核过：即使 `epoch_cas` 先跑并改了 epoch，`positive_rowid` 的 ABORT 也会把同语句内的 epoch 变更一并回滚，L1245-1263 的 `unchangedRejection` 确实覆盖了这一点。

---

# 判定

**NOT PASS — P0:0 / P1:2 / P2:4 / P3:5。**无阻断性 material design fork；全部为 Decision #62 所指的 ordinary repairs（一条触发器 WHEN 子句改写、一条可选新触发器、一个 UUID 常量替换、四处测试补齐、两段文档扩写）。

我确认了几件对方做对且我攻不动的事，以免修复时被误改：`+1` epoch 谱系不可重放（`expected_deployment_epoch` UNIQUE + 反向守卫 `EXISTS(expected=OLD AND claimed=NEW)` 使每个 epoch 至多授权一次前进，且因 `claimed = expected + 1` 无法构造递减）；`recursive_triggers=0` 下 trigger body 触发**其他**表的触发器仍会执行（SQLite 只跳过 frame 栈上 token 相同的子程序），故反向守卫在两种设置下都生效；`local_workspace_restore_operation_epoch_cas` 与 `positive_rowid` 的 AFTER 次序无关性成立；写者的 `foreign_keys` 只读检查、不自行配置连接、不回滚未开启的事务（L361-365/L374-378/L410-414）与 L1551/L1600 的证据一致；RED 设计中"UUID 依赖用例必须另跑只修 GLOB 的隔离基线"（L76-81）是本包最关键的正确判断，不要在修复时弱化。

`docs/research/stage-04-frozen-a-local-c-domain-gap-20260909.md` 所记的 C-domain 矛盾已由 Decision #61 关闭，本包 L517 的 `length(CAST(resolved_bundle_digest AS BLOB)) = 64` 断言保住了它；本次七个新对象未触碰该断言。Stage-4 的 `final-v12-active-position-manifest.ts:101-102` 仍钉在 **#61 之前**的 `655c1f75…`，本次修正后将落后两代——这与 packet L85-86 "Preserve the named Stage-4 diagnostic RED" 及 Decision #61 限制 4 一致，属正确的延后，不是本包的遗漏。

下面把上述修复整理成可执行清单供 Boss 批准。

Boss，`ExitPlanMode` 在本会话不可用，故不另行提交计划工具调用；上文即完整审查交付。按你的只读约束，我未写任何文件（含计划文件）。

修复清单摘要（供实施者本地验证，按你的规定不再复审）：

| 编号 | 修复 | 对象数影响 |
|---|---|---|
| P1-1 | `platform_authority_state_no_replace` WHEN 改为 `EXISTS (SELECT 1 FROM platform_authority_state)`；新增 `platform_authority_state_identity_immutable BEFORE UPDATE … WHEN NEW.rowid IS NOT OLD.rowid`；补省略 PK 与 `singleton=2` 两条负例 | 23 → 24（L499 与 ledger L52 同步） |
| P1-2 | `RESTORE_IDS` 至少一个换成覆盖全部 16 个 hex 字符的 canonical id 并走成功正控 | 0 |
| P2-1 | recursion 参数化块内补 binding/member **逻辑**域 REPLACE 攻击 | 0 |
| P2-2 | Retained limits 写明 creator-epoch 由写者保证；L1323 后补 restore→`ALREADY_ACTIVE` 不重写测试 | 0 |
| P2-3 | faulty-port 注入 `"9223372036854775806"` 证明 BigInt 无损 | 0 |
| P2-4 | Retained limits 补三个具名 spec 发布触发器与 pointer 无 UPDATE 守卫的后果 | 0 |
| P3×5 | 消息漂移 disposition、`typeof` 一致性、`model_profile_digest` 守卫（**scope 外，仅记入 Stage-6 前置**）、rowid 快照、BEFORE 次序说明 | 0 |

重跑门沿用 packet L83-87；采纳新触发器后 `stage-03-material` 计数应为 82（P1-1 两条负例 × 2 driver × 2 recursion 会使其更高，以实际为准，不要沿用 80 这个数字）。保留既有 Stage-4 diagnostic RED。

两点须随修复一并记录：一是 SHA-256/字节数我未复算（只读无 shell，仅核对 LF 行数与 manifest 一致）；二是 P1-1 的严重度上界与 L1292 对 CHECK/IPK 等价性的依赖，我无法执行 SQLite 复现，必须像 packet §3 对待 AFTER-INSERT rowid 那样，补上具名引擎/版本证据并纳入驱动升级重验清单——在该证据落地前，不得把这一处当作已证的授权。修复后的字节不得对外标为 externally re-reviewed PASS。
