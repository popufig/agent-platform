# Original single-review output — preserved verbatim

Boss，独立对抗性评审已完成（只读；未做任何编辑，未用 shell、子代理、第二模型或第二次评审）。计划文件无法写入（Write 在本会话被禁用），因此完整评审如下。

---

# 一、Findings（按 P0/P1/P2/P3）

## P0 — 无

三列 UNIQUE 确实解决了 `:974` / `:1809` 的强制 FK 接口；未发现使 correction 本身失效的缺陷。

## P1

### P1-1 packet 要求的 `fresh-v12-schema-root` gate 目前已经是红的，且未被披露

- 位置：packet:95 要求 "sandbox-profile/fresh-v12-schema-root"；`skeleton/runtime/package.json:22` 该脚本运行 `src/platform/sandbox-profile-v1.test.ts`。
- 反例：`skeleton/runtime/src/platform/sandbox-profile-v1.test.ts:4-8` 导入 `canonicalSandboxProfileV1`、`parseCanonicalSandboxProfileV1`；P owner 的 pre/postimage 只导出 `createCanonicalFinalV12SandboxProfile`（packet:618）与 `parseCanonicalFinalV12SandboxProfile`（packet:710）。全仓检索，这两个标识符只出现在该测试文件里。在 `"type":"module"` + tsx 下这是链接期 SyntaxError，与本次 correction 无关地使该 gate 非零退出。它对 typecheck 不可见，因为该文件被 `tsconfig.json:68` 排除，且不在 `tsconfig.stages-03-04.json` 的 include 中——这正好解释了"两个 typecheck 均通过"。
- 后果：按 packet:95-98 执行的人会撞上一个未披露的红，而 packet 自己的规则（"Missing-module, typecheck or arbitrary assertion failures do not count"）没有给它任何 attribution 路径，等于诱导 false green 或无归因豁免。
- 最小修正：把该测试文件加入 frozen inputs 并加一句披露，给它与 Stage-4 diagnostic（packet:69-72,97-98）相同的 exact-attribution 处理。**不要**在这两文件边界内修那个陈旧测试。

### P1-2 测试替换静默删除了两个 P installer 的唯一覆盖

- 位置：preimage `skeleton/runtime/src/platform/final-v12-p-parent-schema.test.ts:24-36` 是 `installCanonicalFinalV12SandboxProfileSchema`（`sandbox-profile-v1.ts:589` / packet:765）与 `installCanonicalFinalV12ModelProfileSchema`（`canonical-final-v12-model-profile.ts:236`）在全仓的唯一调用者，也是两个 P owner 六个 trigger 名称清单的唯一断言。新 postimage 直接展开常量数组安装（packet:838-840）。
- 反例：从 `sandbox-profile-v1.ts:590-591` 的循环体里删掉一个 trigger（或删其 model-profile 孪生体）。此后两个 installer 在全仓零调用者，`stage-03-material` 仍 103/103，两个 typecheck 仍通过。packet:30-35 只描述新增，从未说明退休了哪一个 preimage case。
- 最小修正：在新测试里加约 4 行——在全新内存库上调用两个 installer 并断言 `sqlite_schema` 里六个 trigger 名字；并在 packet §"Complete test ownership and limits" 记录 retained/dropped case 映射。

## P2

### P2-1 formal RED 规格要求了 frozen 测试无法产生的证据
packet:88-90 要求 RED 显示 "real child statement preparation rejects the unresolved FK"，但 postimage 里没有任何 real child，只有私有 `profile_parent_key_probe`（packet:867-877）——而 packet:37-39 自己坚持它绝非 real owner。最小修正：第 2 臂改写为"私有三列 child interface probe 的 INSERT 准备失败"。

### P2-2 "logical and physical conflicts" 并未被证据区分
packet:42-43 声称覆盖逻辑/物理冲突。packet:917 的四个用例（`[P,null] [P,1] [SECOND,1] [SECOND,2]`）全部终止于无条件的 `platform_sandbox_profile_singleton_birth` BEFORE INSERT（packet:760），该 trigger 在任何唯一性/rowid 冲突解析之前触发，四者断言同一条消息。证据实际证明的是"任何 REPLACE 形式都在冲突解析前被抢先阻止"（这很有价值），但无法区分两类冲突，且不存在可达的调度能区分。最小修正：改写为"在两种 recursive-trigger 设置下，每种 REPLACE 形式都在冲突解析前被抢先拒绝"。

### P2-3 新的 stale pin 会在同一断言里遮蔽已经陈旧的 A-local pin
`final-v12-active-position-manifest.test.ts:37` 对每个 position 比对真实摘要，首个不匹配即失败。`final-v12-active-position-manifest.ts:101-102` 仍是 #61 之前的 `655c1f75…`/`5b04de0d…`，所以该测试今天就已失败（11/13，见 `execution-stage-03-restore-retention-correction-completion-20260910.md:84,93`）。correction 之后 `P_PROFILE`（同文件 :86，按 Decision #59 组序为第 1 组）成为首个不匹配，遮蔽 Decision #61 第 4 条的四个 stale A slot。最小修正：在 packet:69-72 预先写明预期结果——Stage-4 diagnostic 仍为 11/13，首个不匹配 slot 由 A-local 变为 `P_PROFILE`，A 的陈旧是被遮蔽而非被解决。

### P2-4 承载"stale by design"结论的文件本身未被 pin
packet:69-72 对 Stage-4 diagnostic P_PROFILE source-closure pin 断言了具体后果，但 `skeleton/runtime/src/platform/final-v12-active-position-manifest.ts` 不在 46 个 frozen inputs（packet:116-162）中，实施时无法逐字节验证该断言。最小修正：作为只读第 47 个 input pin 加入。

## P3

1. **`recursive_triggers=0` 臂应标注为 negative control。** `docs/falsified.md:698` 把 `recursive_triggers = 1` 列为必需运行模式；packet:43-44 与 packet:912 的循环对称呈现两种设置。按 falsified.md 自身对 unsafe-PRAGMA 的措辞，把 OFF 臂标为"故意不受支持模式的负控制"。
2. **无条件 ROLLBACK 会遮蔽原始错误。** packet:851 `catch(error){db.exec("ROLLBACK");throw error;}`；若 `BEGIN IMMEDIATE` 本身失败，ROLLBACK 抛出 "cannot rollback - no transaction is active" 顶替真因。
3. **NULL 用例证明的是 probe 表属性，不是 P 属性。** packet:908 断言的 `/NOT NULL/` 来自 probe 自身列声明（packet:869-871）；MATCH SIMPLE 下部分 NULL 的 FK 元组根本不被强制。要么从 packet:41-42 删去 "NULL child rejection"，要么加一个可空 probe 变体显式展示 SIMPLE-match 跳过。
4. **可执行发现只点名了一个 child。** `stage-03-sandbox-profile-parent-key-gap-20260910.md:29-30` 两个驱动都只报 `platform_session_lifecycle_recovery_operations`；packet:15-17 的"both complete lifecycle declarations"实为一次 prepare 失败 + 一次静态清单推断。应把 `:974` 那条边标为 inventory-derived。
5. **autoindex 命名稳定性被保住但无强制。** 新 UNIQUE 置于既有 UNIQUE 之后（packet:753-754），保持 `sqlite_autoindex_platform_sandbox_profiles_1/_2` 不变；这对将来扩展 `registry-admin-policy-v12-publication-contribution.ts:106-154` 的 implied-autoindex 清单很重要，但没有任何测试钉住该顺序。
6. **R 比对是逐对象而非基数级。** packet:853-854 比对 142 个导出对象的 `sql`，但不断言"无意外对象"；模块自带的基数校验（`registry-admin-policy-v12-publication-contribution.ts:294-302`）在此不可用（P/A-local 对象共存）。packet:33-34 应显式声明该限制。

---

# 二、经攻击后仍成立的结论（关键正面验证）

1. **delta 算术精确闭合。** `  UNIQUE (sandbox_profile_id, sandbox_profile_digest, base_image_digest),\n` 恰为 74 字节；26,196 + 74 = 26,270、592 + 1 = 593，与 manifest（packet:168）完全一致。仓库 preimage `sandbox-profile-v1.ts:564-581` 与 packet:739-757 仅差插入的 754 行。
2. **该键确实解决强制 FK 接口。** 表级 `UNIQUE(a,b,c)` 生成非 partial 唯一索引，各列排序规则继承列上声明的 `COLLATE BINARY`，正是 SQLite parent-key 查找所要求；probe（packet:867-877）逐字复刻 `:974`/`:1809`，且 SQLite 对 parent 列顺序不敏感。
3. **不会与既有二列 selector FK 产生歧义**（`deployment-binding-authority-v4-schema.ts:63`）：SQLite 要求索引键数 == FK 列数，三列索引无法被二列 FK 捕获；packet:847-852 的 authority 插入 + `foreign_key_check` 实测覆盖。
4. **新约束不可能拒绝旧约束接受的任何行**——它被既有二列 UNIQUE 逻辑蕴含；唯一行为增量是 FK 可解析性与新的 ON CONFLICT target。
5. **用例计数诚实。** 由字面字节独立复算：2 驱动 ×（metadata + probe + triple-UPSERT + rollback + reopen）= 10 个旧源失败；2×4 retention + 1 顶层 codec = 9 个控制；合计 19。86/86 → 103/103 即 +17 = 19 − 2（preimage 两个用例），与 `execution-stage-03-restore-retention-correction-completion-20260910.md:84` 吻合。
6. **supersession 恰为一个输入。** 旧 restore/retention packet 输入表 `stage-03-restore-retention-literal-packet-20260910.md:126-153` 共 28 行，仅第 143 行是 `b1ff483f…` 的 `sandbox-profile-v1.ts`；`final-v12-p-parent-schema.test.ts` 不在其中。四个 A-local postimage 在 packet:151-154 原样重钉，且与仓库实际行数（89、82）及前一份 receipt 一致。
7. **"唯一 P parent" 成立**：仅 `sandbox-profile-v1.ts` 创建 `platform_sandbox_profiles`；`deployment-binding-authority-v12.ts:120` 只是引用。
8. **无仓库测试钉住 P 的 DDL 字节或索引清单**：`deployment-binding-authority-v4-schema.test.ts:56-66` 为运行时快照；`deployment-binding-v4-authority.test.ts:1039` 是 13 值位置化 INSERT，不受表级约束影响；`registry-admin-policy-v12-stage-1-surface.test.ts:182-183` 计数 242/165，因未增删文件而不受影响（这也说明复用既有测试路径是必需的正确选择）。
9. **probe 不是被禁止的 miniature fixture parent**——而且替换实际上**移除了**旧测试 `final-v12-p-parent-schema.test.ts:27` 里被禁止的微型 fixture parent（`platform_service_principals`、`platform_authority_state`），改为安装完整 frozen R contribution、真实 P/model owner 与完整 24 对象 A-local fragment。
10. **无迁移风险**：仓库不存在任何签入的 `.sqlite`/`.db` 产物，"仅新装消费"安全；canonical bytes、四个 digest 域、public API 与 profile 身份均未触动。

# 三、范围纪律

未发现任何**新的实质性 fork**。全部建议修正都是普通本地修复，落在已授权的两文件边界 + packet 散文内；不涉及 lifecycle、profile rotation、canonical codec 重设计、Stage-4 manifest 或 Stage-6 publisher。packet:102-110 的 retained limits 表述准确，本评审不豁免其中任何一条。

# 四、结论

- **Verdict: NOT PASS — P0:0 P1:2 P2:4 P3:6**
- **两份完整 literal postimage 均已完整读取**：source（packet 175–769，593 行）与 test（packet 775–967，191 行），另加全部散文 1–174。未在 preface 处停止。
- 修复后的字节不得表述为经外部重新评审的 PASS；本评审不再重跑。
