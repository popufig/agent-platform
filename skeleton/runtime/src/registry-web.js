"use strict";

const TOKEN_STORAGE_KEY = "agent-platform.registry-web.preview-token";
const BASE64URL_TOKEN = /^[A-Za-z0-9_-]{16,512}$/;
const REQUEST_TIMEOUT_MS = 20_000;
const LIST_PAGE_SIZE = 50;
const TEXT_ENCODER = new TextEncoder();

class PreviewRequestError extends Error {
  constructor(code, message, status = null) {
    super(message);
    this.name = "PreviewRequestError";
    this.code = code;
    this.status = status;
  }
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function safeJson(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "无法序列化此响应。";
  }
}

function consumeLaunchToken() {
  let launchToken = null;
  const fragment = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;

  if (fragment !== "") {
    const parameters = new URLSearchParams(fragment);
    launchToken = parameters.get("token");

    if (launchToken !== null && BASE64URL_TOKEN.test(launchToken)) {
      try {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, launchToken);
      } catch {
        // The launch capability remains usable in memory for this document.
        // Reload persistence is optional; API authorization remains unchanged.
      }
    } else {
      launchToken = null;
    }

    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    try {
      window.history.replaceState(null, document.title, cleanUrl);
    } catch {
      // Keep the in-memory capability when the browser cannot rewrite history.
      // Navigating to the clean URL here would discard it when storage is blocked.
    }
  }

  if (launchToken !== null) return launchToken;
  try {
    const stored = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    return stored !== null && BASE64URL_TOKEN.test(stored) ? stored : null;
  } catch {
    return null;
  }
}

let previewToken = consumeLaunchToken();

const elements = {
  apiState: document.querySelector("#api-state"),
  authNotice: document.querySelector("#auth-notice"),
  authNoticeTitle: document.querySelector("#auth-notice-title"),
  authNoticeMessage: document.querySelector("#auth-notice-message"),
  notification: document.querySelector("#notification"),
  refreshStatus: document.querySelector("#refresh-status"),
  statusMode: document.querySelector("#status-mode"),
  statusBackend: document.querySelector("#status-backend"),
  statusOrigin: document.querySelector("#status-origin"),
  statusExpiry: document.querySelector("#status-expiry"),
  statusCapabilities: document.querySelector("#status-capabilities"),
  statusLimitations: document.querySelector("#status-limitations"),
  statusRaw: document.querySelector("#status-raw"),
  refreshAgents: document.querySelector("#refresh-agents"),
  createAgentForm: document.querySelector("#create-agent-form"),
  createAgentSubmit: document.querySelector("#create-agent-submit"),
  agentDisplayName: document.querySelector("#agent-display-name"),
  agentDisplayNameBytes: document.querySelector("#agent-display-name-bytes"),
  agentsMeta: document.querySelector("#agents-meta"),
  agentsList: document.querySelector("#agents-list"),
  loadMoreAgents: document.querySelector("#load-more-agents"),
  agentsRaw: document.querySelector("#agents-raw"),
  scenarioForm: document.querySelector("#scenario-form"),
  scenarioSubmit: document.querySelector("#scenario-submit"),
  scenarioAgentName: document.querySelector("#scenario-agent-name"),
  scenarioAgentNameBytes: document.querySelector("#scenario-agent-name-bytes"),
  scenarioTitle: document.querySelector("#scenario-title"),
  scenarioTitleBytes: document.querySelector("#scenario-title-bytes"),
  scenarioResult: document.querySelector("#scenario-result"),
  scenarioFacts: document.querySelector("#scenario-facts"),
  scenarioJson: document.querySelector("#scenario-json"),
  sessionsForm: document.querySelector("#sessions-form"),
  sessionsSubmit: document.querySelector("#sessions-submit"),
  conversationId: document.querySelector("#conversation-id"),
  sessionAgentId: document.querySelector("#session-agent-id"),
  sessionsMeta: document.querySelector("#sessions-meta"),
  sessionsList: document.querySelector("#sessions-list"),
  loadMoreSessions: document.querySelector("#load-more-sessions"),
  sessionsRaw: document.querySelector("#sessions-raw"),
  sessionOpenResult: document.querySelector("#session-open-result"),
  sessionOpenFacts: document.querySelector("#session-open-facts"),
  sessionOpenJson: document.querySelector("#session-open-json"),
};

let agentPageState = {
  items: [],
  nextCursor: null,
  currentPageCount: 0,
};
let sessionPageState = {
  items: [],
  nextCursor: null,
  currentPageCount: 0,
  scope: null,
};

function setApiState(kind, text) {
  elements.apiState.className = `state-pill state-${kind}`;
  elements.apiState.textContent = text;
}

function notify(kind, message) {
  elements.notification.className = `notice notice-${kind}`;
  elements.notification.textContent = message;
  elements.notification.hidden = false;
}

function clearNotification() {
  elements.notification.hidden = true;
  elements.notification.textContent = "";
}

function showAuthNotice(reason) {
  const copy = {
    missing: [
      "没有可用的预览令牌。",
      "请使用服务启动时输出的、包含 #token=… 的完整 URL 打开本页。令牌优先保存到当前标签页的 sessionStorage，并会立即从地址栏移除。",
    ],
    rejected: [
      "预览令牌不可用。",
      "服务可能已经重启。请使用当前服务终端新输出的完整 URL 重新打开页面。",
    ],
    expired: [
      "开发预览身份已到期。",
      "请等待服务自动停止，再在终端重新运行 make web，并使用新输出的完整 URL。旧 URL 不能继续使用。",
    ],
  };
  const [title, message] = copy[reason] ?? copy.missing;
  elements.authNoticeTitle.textContent = title;
  elements.authNoticeMessage.textContent = message;
  elements.authNotice.hidden = false;
}

function disableAuthenticatedControls(disabled) {
  for (const element of document.querySelectorAll("[data-needs-auth]")) {
    if (element instanceof HTMLFormElement) {
      for (const control of element.elements) control.disabled = disabled;
    } else {
      element.disabled = disabled;
    }
  }
}

function setButtonBusy(button, busy, busyLabel) {
  if (!button.dataset.idleLabel) button.dataset.idleLabel = button.textContent;
  button.disabled = busy || previewToken === null;
  button.setAttribute("aria-busy", String(busy));
  button.textContent = busy ? busyLabel : button.dataset.idleLabel;
}

function isUnicodeScalarText(value) {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function validateUtf8Field(input, hint, maximumBytes, label) {
  const bytes = TEXT_ENCODER.encode(input.value).byteLength;
  let error = "";
  if (input.value !== "" && !isUnicodeScalarText(input.value)) {
    error = `${label}必须是有效的 Unicode 文本。`;
  } else if (bytes > maximumBytes) {
    error = `${label}最多允许 ${maximumBytes} 个 UTF-8 字节；当前为 ${bytes} 字节。`;
  }
  input.setCustomValidity(error);
  hint.textContent = `${bytes} / ${maximumBytes} UTF-8 字节${error === "" ? "" : " · 超出后端限制"}`;
  hint.classList.toggle("field-hint-error", error !== "");
  return error === "";
}

function validateCreateAgentFields() {
  return validateUtf8Field(
    elements.agentDisplayName,
    elements.agentDisplayNameBytes,
    256,
    "显示名称",
  );
}

function validateScenarioFields() {
  const nameValid = validateUtf8Field(
    elements.scenarioAgentName,
    elements.scenarioAgentNameBytes,
    256,
    "Agent 显示名称",
  );
  const titleValid = validateUtf8Field(
    elements.scenarioTitle,
    elements.scenarioTitleBytes,
    512,
    "Session 标题",
  );
  return nameValid && titleValid;
}

function friendlyError(error) {
  const code = error instanceof PreviewRequestError ? error.code : "UNKNOWN";
  const messages = {
    MISSING_PREVIEW_TOKEN:
      "缺少开发预览令牌，请使用启动日志中的完整 URL 重新打开页面。",
    UNAUTHENTICATED: "预览令牌或开发身份已失效，请重新启动服务并使用新的 URL。",
    IDENTITY_EXPIRED:
      "开发预览身份已到期。请等待服务自动停止，再重新运行 make web；旧 URL 已不可用。",
    FORBIDDEN: "当前开发身份没有执行此操作的授权，后端已拒绝请求。",
    ORIGIN_REJECTED: "浏览器 Origin 与服务启动时绑定的 IP/端口不一致。",
    HOST_REJECTED: "访问地址与服务绑定的精确 IP/端口不一致。",
    INVALID_INPUT: "输入不符合新后端的严格数据约束，请检查名称与 ID。",
    INVALID_REQUEST: "请求不符合新 API 契约，请刷新页面后重试。",
    INVALID_QUERY: "Conversation、Agent 或 Session ID 不符合规范。",
    NOT_FOUND: "目标记录不存在，或已不在当前授权范围内。",
    CONFLICT: "后端检测到并发或版本冲突，没有覆盖已有状态。",
    CORRUPT_STORED_STATE: "后端检测到存储事实不一致，已安全停止操作。",
    COMMIT_OUTCOME_UNKNOWN:
      "提交结果未知：操作可能已经 durable commit。禁止盲目重试，请先检查已保留事实或重新启动干净预览。",
    SCENARIO_PARTIAL_FAILURE:
      "样例链只完成了一部分：之前的 durable commit 仍可能有效。禁止盲目重试。",
    UNAVAILABLE: "后端当前不可用，请稍后重试并检查服务日志。",
    INTERNAL_ERROR: "后端发生内部错误，操作没有被页面视为成功。",
    TIMEOUT: "请求等待超过 20 秒，后端可能仍在启动或执行事务。",
    NETWORK_ERROR: "无法连接后端，请确认服务仍在运行且 Tailscale 路径可达。",
    INVALID_RESPONSE: "后端返回了不符合新 API 契约的响应。",
    HTTP_ERROR: "后端拒绝了请求，但没有返回可识别的错误结构。",
    UNKNOWN: "发生未识别的页面错误。",
  };
  const base = messages[code] ?? "请求失败。";
  let detail = "";
  if (error instanceof PreviewRequestError) {
    if (code === "SCENARIO_PARTIAL_FAILURE") {
      const completed = /after ([0-9]+) confirmed durable commits/.exec(
        error.message,
      )?.[1];
      if (completed !== undefined) {
        detail += ` 后端确认已有 ${completed} 次 durable commit 完成。`;
      }
      if (/last commit outcome is unknown/i.test(error.message)) {
        detail += " 最后一次提交结果仍未知。";
      }
      if (error.status === 401) {
        detail += " 预览身份同时已失效；请等待服务自动停止后重新运行 make web。";
      }
    } else if (!messages[code]) {
      detail = ` ${String(error.message).slice(0, 300)}`;
    }
  }
  return `[${code}] ${base}${detail}`;
}

function revokeRejectedToken(code, status, message) {
  if (
    status !== 401 &&
    code !== "UNAUTHENTICATED" &&
    code !== "IDENTITY_EXPIRED"
  ) {
    return;
  }
  previewToken = null;
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // The current page remains fail-closed even if storage is unavailable.
  }
  disableAuthenticatedControls(true);
  const expired =
    code === "IDENTITY_EXPIRED" ||
    (status === 401 && code === "SCENARIO_PARTIAL_FAILURE") ||
    /identity[^.]*expired|expired[^.]*identity/i.test(message);
  showAuthNotice(expired ? "expired" : "rejected");
}

async function apiRequest(path, options = {}) {
  if (previewToken === null) {
    throw new PreviewRequestError(
      "MISSING_PREVIEW_TOKEN",
      "Preview token is unavailable",
    );
  }

  const target = new URL(path, window.location.origin);
  if (target.origin !== window.location.origin) {
    throw new PreviewRequestError(
      "INVALID_REQUEST",
      "Cross-origin API target rejected",
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );
  const method = options.method ?? "GET";
  const headers = new Headers({
    Accept: "application/json",
    Authorization: `Bearer ${previewToken}`,
  });
  let body;
  if (Object.hasOwn(options, "body")) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  let response;
  let payload;
  try {
    response = await window.fetch(target, {
      method,
      headers,
      body,
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      signal: controller.signal,
    });

    // Authentication failure is authoritative even if an intermediary or damaged
    // backend later supplies a malformed/non-JSON error body.
    if (response.status === 401) {
      revokeRejectedToken("UNAUTHENTICATED", response.status, "");
    }

    try {
      payload = await response.json();
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === "AbortError")
      ) {
        throw new PreviewRequestError("TIMEOUT", "Response body timed out");
      }
      throw new PreviewRequestError(
        "INVALID_RESPONSE",
        "Response body is not JSON",
      );
    }
  } catch (error) {
    if (error instanceof PreviewRequestError) throw error;
    if (
      controller.signal.aborted ||
      (error instanceof DOMException && error.name === "AbortError")
    ) {
      throw new PreviewRequestError("TIMEOUT", "Request timed out");
    }
    throw new PreviewRequestError("NETWORK_ERROR", "Fetch failed");
  } finally {
    window.clearTimeout(timeout);
  }

  if (!isRecord(payload) || typeof payload.ok !== "boolean") {
    throw new PreviewRequestError(
      "INVALID_RESPONSE",
      "Response envelope is invalid",
    );
  }
  if (payload.ok === true) {
    if (!Object.hasOwn(payload, "data")) {
      throw new PreviewRequestError(
        "INVALID_RESPONSE",
        "Success response has no data",
      );
    }
    if (!response.ok) {
      throw new PreviewRequestError(
        "INVALID_RESPONSE",
        "HTTP and success envelope disagree",
      );
    }
    if (previewToken === null) {
      throw new PreviewRequestError(
        "UNAUTHENTICATED",
        "Preview authorization was revoked while this request was in flight",
        401,
      );
    }
    setApiState("ok", "后端已连接");
    return payload.data;
  }

  const error = isRecord(payload.error) ? payload.error : null;
  const code =
    error !== null && typeof error.code === "string"
      ? error.code
      : "HTTP_ERROR";
  const message =
    error !== null && typeof error.message === "string"
      ? error.message
      : `HTTP ${response.status}`;
  revokeRejectedToken(code, response.status, message);
  throw new PreviewRequestError(code, message, response.status);
}

function replaceList(list, values, fallback) {
  list.replaceChildren();
  if (!Array.isArray(values) || values.length === 0) {
    const item = document.createElement("li");
    item.textContent = fallback;
    list.append(item);
    return Array.isArray(values);
  }
  for (const value of values) {
    const item = document.createElement("li");
    item.textContent = typeof value === "string" ? value : safeJson(value);
    list.append(item);
  }
  return true;
}

function setRawDetails(details, value, visible) {
  const pre = details.querySelector("pre");
  pre.textContent = safeJson(value);
  details.hidden = !visible;
}

function fact(label, value) {
  const wrapper = document.createElement("div");
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent =
    value === null || value === undefined || value === "" ? "—" : String(value);
  wrapper.append(term, description);
  return wrapper;
}

function renderFacts(container, entries) {
  container.replaceChildren(
    ...entries.map(([label, value]) => fact(label, value)),
  );
}

function formatExpiry(value) {
  if (typeof value !== "number" && typeof value !== "string")
    return "响应未提供";
  const milliseconds = Number(value);
  if (!Number.isFinite(milliseconds)) return "响应值无效";
  const date = new Date(milliseconds);
  return Number.isNaN(date.getTime())
    ? "响应值无效"
    : date.toLocaleString("zh-CN");
}

function renderStatus(data) {
  if (!isRecord(data)) {
    setRawDetails(elements.statusRaw, data, true);
    throw new PreviewRequestError(
      "INVALID_RESPONSE",
      "Status data is not an object",
    );
  }
  elements.statusMode.textContent =
    typeof data.mode === "string" ? data.mode : "响应未提供";
  elements.statusBackend.textContent =
    typeof data.backend === "string" ? data.backend : "响应未提供";
  elements.statusOrigin.textContent =
    typeof data.bindOrigin === "string" ? data.bindOrigin : "响应未提供";
  elements.statusExpiry.textContent = formatExpiry(data.identityExpiresAtMs);
  const capabilitiesKnown = replaceList(
    elements.statusCapabilities,
    data.capabilities,
    "响应未提供能力清单",
  );
  const limitationsKnown = replaceList(
    elements.statusLimitations,
    data.limitations,
    "prompt / message / model / route / Turn / Transcript / Workspace 均未实现",
  );
  const recognized =
    typeof data.mode === "string" &&
    typeof data.backend === "string" &&
    typeof data.bindOrigin === "string" &&
    capabilitiesKnown &&
    limitationsKnown;
  setRawDetails(elements.statusRaw, data, !recognized);
}

async function loadStatus() {
  setButtonBusy(elements.refreshStatus, true, "正在刷新…");
  clearNotification();
  try {
    const data = await apiRequest("/api/status");
    renderStatus(data);
  } catch (error) {
    setApiState("error", "后端不可用");
    notify("error", friendlyError(error));
  } finally {
    setButtonBusy(elements.refreshStatus, false, "");
  }
}

function addChip(parent, text) {
  const chip = document.createElement("span");
  chip.className = "status-chip";
  chip.textContent = text;
  parent.append(chip);
}

function pageCursor(data) {
  if (
    !Object.hasOwn(data, "nextCursor") ||
    (data.nextCursor !== null &&
      (typeof data.nextCursor !== "string" || data.nextCursor === ""))
  ) {
    throw new PreviewRequestError(
      "INVALID_RESPONSE",
      "Page response has no valid nextCursor",
    );
  }
  return data.nextCursor;
}

function syncAgentListControls(busy = false) {
  elements.refreshAgents.disabled = busy || previewToken === null;
  elements.loadMoreAgents.disabled =
    busy || previewToken === null || agentPageState.nextCursor === null;
  elements.loadMoreAgents.hidden = agentPageState.nextCursor === null;
}

function clearAgentResults(message = "正在读取 Agent…") {
  agentPageState = { items: [], nextCursor: null, currentPageCount: 0 };
  elements.agentsList.replaceChildren();
  elements.agentsMeta.textContent = message;
  setRawDetails(elements.agentsRaw, null, false);
  syncAgentListControls();
}

function renderAgents(data, options = {}) {
  if (!isRecord(data) || !Array.isArray(data.items)) {
    elements.agentsMeta.textContent =
      "响应缺少可识别的 items；可展开原始数据检查。";
    setRawDetails(elements.agentsRaw, data, true);
    throw new PreviewRequestError(
      "INVALID_RESPONSE",
      "Agent page has no items array",
    );
  }

  const nextCursor = pageCursor(data);
  const items = options.append
    ? [...agentPageState.items, ...data.items]
    : [...data.items];
  agentPageState = {
    items,
    nextCursor,
    currentPageCount: data.items.length,
  };
  elements.agentsList.replaceChildren();
  setRawDetails(elements.agentsRaw, data, false);
  elements.agentsMeta.textContent = `本页 ${data.items.length} 个 · 累计 ${items.length} 个 Agent · ${
    nextCursor === null ? "已到末页" : "还有更多"
  } · consistency ${
    typeof data.consistency === "string" ? data.consistency : "未知"
  } · pageSize ${typeof data.pageSize === "number" ? data.pageSize : "未知"}`;
  syncAgentListControls();

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-card";
    empty.textContent =
      "当前 Registry 中还没有 Agent。可创建一个普通 Agent，或运行完整样例。";
    elements.agentsList.append(empty);
    return;
  }

  for (const item of items) {
    if (!isRecord(item)) {
      const unknown = document.createElement("div");
      unknown.className = "data-card";
      unknown.textContent = safeJson(item);
      elements.agentsList.append(unknown);
      continue;
    }
    const card = document.createElement("article");
    card.className = "data-card";
    const header = document.createElement("div");
    header.className = "data-card-header";
    const title = document.createElement("h3");
    title.textContent =
      typeof item.displayName === "string" ? item.displayName : "未命名 Agent";
    header.append(title);
    const identifier = document.createElement("p");
    identifier.className = "identifier";
    identifier.textContent =
      typeof item.agentId === "string" ? item.agentId : "Agent ID 未提供";
    const chips = document.createElement("div");
    chips.className = "card-facts";
    addChip(
      chips,
      `状态 ${typeof item.status === "string" ? item.status : "未知"}`,
    );
    addChip(chips, `当前配置 ${item.currentConfigVersion ?? "未发布"}`);
    if (item.rowVersion !== undefined) addChip(chips, `row ${item.rowVersion}`);
    card.append(header, identifier, chips);
    elements.agentsList.append(card);
  }
}

async function loadAgents(options = {}) {
  const append = options.append === true;
  const cursor = append ? agentPageState.nextCursor : null;
  if (append && cursor === null) return;
  const activeButton = append
    ? elements.loadMoreAgents
    : elements.refreshAgents;
  if (!append) clearAgentResults();
  setButtonBusy(activeButton, true, append ? "正在加载…" : "正在读取…");
  syncAgentListControls(true);
  if (!options.quiet) clearNotification();
  const query = new URLSearchParams({ pageSize: String(LIST_PAGE_SIZE) });
  if (cursor !== null) query.set("cursor", cursor);
  try {
    const data = await apiRequest(`/api/agents?${query.toString()}`);
    renderAgents(data, { append });
  } catch (error) {
    if (!options.quiet) notify("error", friendlyError(error));
    throw error;
  } finally {
    setButtonBusy(activeButton, false, "");
    syncAgentListControls();
  }
}

async function createAgent(event) {
  event.preventDefault();
  validateCreateAgentFields();
  if (!elements.createAgentForm.reportValidity()) return;
  setButtonBusy(elements.createAgentSubmit, true, "正在创建…");
  clearNotification();
  try {
    const data = await apiRequest("/api/agents", {
      method: "POST",
      body: { displayName: elements.agentDisplayName.value },
    });
    if (!isRecord(data) || !isRecord(data.agent)) {
      setRawDetails(elements.agentsRaw, data, true);
      notify(
        "error",
        "[INVALID_RESPONSE] Agent 已请求创建，但响应缺少 agent 投影，请查看原始数据。",
      );
      return;
    }
    const createdName =
      typeof data.agent.displayName === "string"
        ? data.agent.displayName
        : elements.agentDisplayName.value;
    elements.createAgentForm.reset();
    validateCreateAgentFields();
    try {
      await loadAgents({ quiet: true });
      notify("success", `Agent“${createdName}”已通过新后端创建。`);
    } catch (refreshError) {
      notify(
        "warning",
        `Agent“${createdName}”已创建，但列表刷新失败。${friendlyError(refreshError)}`,
      );
    }
  } catch (error) {
    const ambiguous =
      error instanceof PreviewRequestError &&
      [
        "COMMIT_OUTCOME_UNKNOWN",
        "TIMEOUT",
        "NETWORK_ERROR",
        "INVALID_RESPONSE",
      ].includes(
        error.code,
      );
    const prefix = ambiguous
      ? "Agent 创建响应未得到可信确认，但操作可能已经 durable commit；禁止盲目重试，请先刷新 Agent 列表或启动干净预览。 "
      : "";
    notify("error", `${prefix}${friendlyError(error)}`);
  } finally {
    setButtonBusy(elements.createAgentSubmit, false, "");
  }
}

function clearScenarioResult() {
  elements.scenarioResult.hidden = true;
  elements.scenarioFacts.replaceChildren();
  elements.scenarioJson.textContent = "";
}

function renderScenario(data) {
  const agent = isRecord(data.agent) ? data.agent : {};
  const conversation = isRecord(data.conversation) ? data.conversation : {};
  const session = isRecord(data.session) ? data.session : {};
  const configuration = isRecord(data.configuration) ? data.configuration : {};
  const tool = isRecord(data.tool) ? data.tool : {};
  const skill = isRecord(data.skill) ? data.skill : {};

  renderFacts(elements.scenarioFacts, [
    ["Agent", agent.displayName ?? agent.agentId],
    ["Agent ID", agent.agentId],
    ["Conversation ID", conversation.conversationId],
    ["Session ID", session.sessionId],
    ["配置版本", configuration.configVersion ?? session.configVersion],
    [
      "资产",
      `${tool.assetVersionId ?? "Tool 未识别"} / ${skill.assetVersionId ?? "Skill 未识别"}`,
    ],
  ]);
  elements.scenarioJson.textContent = safeJson(data);
  elements.scenarioResult.hidden = false;

  if (typeof conversation.conversationId === "string") {
    elements.conversationId.value = conversation.conversationId;
  }
  if (typeof agent.agentId === "string")
    elements.sessionAgentId.value = agent.agentId;

  return {
    agentId: typeof agent.agentId === "string" ? agent.agentId : null,
    conversationId:
      typeof conversation.conversationId === "string"
        ? conversation.conversationId
        : null,
    sessionId: typeof session.sessionId === "string" ? session.sessionId : null,
  };
}

async function runScenario(event) {
  event.preventDefault();
  validateScenarioFields();
  if (!elements.scenarioForm.reportValidity()) return;
  setButtonBusy(elements.scenarioSubmit, true, "正在写入并验证…");
  clearNotification();
  clearScenarioResult();
  clearSessionResults("样例写入完成后将读取新的 Session 范围。");
  let scope = null;
  try {
    const data = await apiRequest("/api/scenarios", {
      method: "POST",
      body: {
        displayName: elements.scenarioAgentName.value,
        sessionTitle: elements.scenarioTitle.value,
      },
    });
    if (!isRecord(data)) {
      throw new PreviewRequestError(
        "INVALID_RESPONSE",
        "Scenario data is not an object",
      );
    }
    scope = renderScenario(data);
    notify(
      "success",
      "完整样例的 retained-fact 写入链已成功；正在验证 Session list 与 open。",
    );

    if (
      scope.agentId === null ||
      scope.conversationId === null ||
      scope.sessionId === null
    ) {
      notify(
        "error",
        "[INVALID_RESPONSE] 写入响应缺少 Agent、Conversation 或 Session ID，无法继续执行读取验证；完整响应已保留。",
      );
      return;
    }

    await loadSessions({ quiet: true });
    await openSession(scope.sessionId, { quiet: true });
    let refreshError = null;
    try {
      await loadAgents({ quiet: true });
    } catch (error) {
      refreshError = error;
    }
    if (refreshError === null) {
      notify(
        "success",
        "完整样例已创建，Session list 与 Session open 读取验证均成功。聊天与执行链仍保持禁用。",
      );
    } else {
      notify(
        "warning",
        `完整样例及 Session 读取验证均成功，但 Agent 列表刷新失败。${friendlyError(refreshError)}`,
      );
    }
  } catch (error) {
    const prefix =
      scope === null
        ? "样例链未完成；部分 durable commit 可能已经成功，禁止盲目重试。请先查看 Agent 列表，必要时等待服务停止后重新运行 make web。"
        : "14 步写入链已返回成功，但后续读取验证未完成；不要再次运行样例来代替读取重试。";
    notify("error", `${prefix} ${friendlyError(error)}`);
  } finally {
    setButtonBusy(elements.scenarioSubmit, false, "");
  }
}

function sessionScope() {
  return {
    conversationId: elements.conversationId.value,
    agentId: elements.sessionAgentId.value,
  };
}

function sameSessionScope(left, right) {
  return left !== null && right !== null &&
    left.conversationId === right.conversationId &&
    left.agentId === right.agentId;
}

function syncSessionListControls(busy = false) {
  elements.sessionsSubmit.disabled = busy || previewToken === null;
  elements.loadMoreSessions.disabled =
    busy || previewToken === null || sessionPageState.nextCursor === null;
  elements.loadMoreSessions.hidden = sessionPageState.nextCursor === null;
}

function clearOpenSessionResult() {
  elements.sessionOpenResult.hidden = true;
  elements.sessionOpenFacts.replaceChildren();
  elements.sessionOpenJson.textContent = "";
}

function clearSessionResults(message = "正在读取 Session…") {
  sessionPageState = {
    items: [],
    nextCursor: null,
    currentPageCount: 0,
    scope: null,
  };
  elements.sessionsList.replaceChildren();
  elements.sessionsMeta.textContent = message;
  setRawDetails(elements.sessionsRaw, null, false);
  clearOpenSessionResult();
  syncSessionListControls();
}

function renderSessions(data, options = {}) {
  if (!isRecord(data) || !Array.isArray(data.items)) {
    elements.sessionsMeta.textContent =
      "响应缺少可识别的 items；可展开原始数据检查。";
    setRawDetails(elements.sessionsRaw, data, true);
    throw new PreviewRequestError(
      "INVALID_RESPONSE",
      "Session page has no items array",
    );
  }

  const nextCursor = pageCursor(data);
  const items = options.append
    ? [...sessionPageState.items, ...data.items]
    : [...data.items];
  sessionPageState = {
    items,
    nextCursor,
    currentPageCount: data.items.length,
    scope: options.scope,
  };
  elements.sessionsList.replaceChildren();
  setRawDetails(elements.sessionsRaw, data, false);
  elements.sessionsMeta.textContent = `本页 ${data.items.length} 个 · 累计 ${items.length} 个 Session · ${
    nextCursor === null ? "已到末页" : "还有更多"
  } · consistency ${
    typeof data.consistency === "string" ? data.consistency : "未知"
  }`;
  syncSessionListControls();
  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-card";
    empty.textContent = "这个 Conversation 与 Agent 范围内没有 Session。";
    elements.sessionsList.append(empty);
    return;
  }

  for (const item of items) {
    if (!isRecord(item)) {
      const unknown = document.createElement("div");
      unknown.className = "data-card";
      unknown.textContent = safeJson(item);
      elements.sessionsList.append(unknown);
      continue;
    }
    const card = document.createElement("article");
    card.className = "data-card";
    const header = document.createElement("div");
    header.className = "data-card-header";
    const title = document.createElement("h3");
    title.textContent =
      typeof item.title === "string" ? item.title : "无标题 Session";
    header.append(title);
    if (typeof item.sessionId === "string") {
      const openButton = document.createElement("button");
      openButton.className = "button button-secondary button-small";
      openButton.type = "button";
      openButton.dataset.needsAuth = "";
      openButton.disabled = previewToken === null;
      openButton.textContent = "Open";
      const openScope = { ...sessionPageState.scope };
      openButton.addEventListener("click", () => {
        openSession(item.sessionId, { scope: openScope }).catch(() => undefined);
      });
      header.append(openButton);
    }
    const identifier = document.createElement("p");
    identifier.className = "identifier";
    identifier.textContent =
      typeof item.sessionId === "string" ? item.sessionId : "Session ID 未提供";
    const chips = document.createElement("div");
    chips.className = "card-facts";
    addChip(
      chips,
      `状态 ${typeof item.status === "string" ? item.status : "未知"}`,
    );
    addChip(chips, `配置 ${item.createdConfigVersion ?? "未知"}`);
    if (item.createdAtMs !== undefined)
      addChip(chips, formatExpiry(item.createdAtMs));
    card.append(header, identifier, chips);
    elements.sessionsList.append(card);
  }
}

async function loadSessions(options = {}) {
  if (!elements.sessionsForm.reportValidity()) {
    throw new PreviewRequestError(
      "INVALID_INPUT",
      "Session scope is incomplete",
    );
  }
  const append = options.append === true;
  const enteredScope = sessionScope();
  const scope = append ? sessionPageState.scope : enteredScope;
  const cursor = append ? sessionPageState.nextCursor : null;
  if (append && (scope === null || cursor === null)) return;
  if (append && !sameSessionScope(scope, enteredScope)) {
    throw new PreviewRequestError(
      "INVALID_INPUT",
      "Session scope changed before pagination",
    );
  }
  if (!append) clearSessionResults();
  else clearOpenSessionResult();
  const activeButton = append
    ? elements.loadMoreSessions
    : elements.sessionsSubmit;
  setButtonBusy(activeButton, true, append ? "正在加载…" : "正在读取…");
  syncSessionListControls(true);
  if (!options.quiet) clearNotification();
  const query = new URLSearchParams({
    conversationId: scope.conversationId,
    agentId: scope.agentId,
    pageSize: String(LIST_PAGE_SIZE),
  });
  if (cursor !== null) query.set("cursor", cursor);
  try {
    const data = await apiRequest(`/api/sessions?${query.toString()}`);
    renderSessions(data, { append, scope });
    if (!options.quiet) {
      notify(
        "success",
        append ? "下一页 Session 读取成功。" : "Session list 读取成功。",
      );
    }
    return data;
  } catch (error) {
    if (!options.quiet) notify("error", friendlyError(error));
    throw error;
  } finally {
    setButtonBusy(activeButton, false, "");
    syncSessionListControls();
  }
}

function renderOpenSession(data) {
  if (!isRecord(data) || !isRecord(data.session)) {
    return false;
  }
  const session = data.session;
  renderFacts(elements.sessionOpenFacts, [
    ["标题", session.title],
    ["Session ID", session.sessionId],
    ["Agent ID", session.agentId],
    ["Conversation ID", session.conversationId],
    ["状态", session.status],
    ["创建配置版本", session.createdConfigVersion],
  ]);
  elements.sessionOpenJson.textContent = safeJson(session);
  elements.sessionOpenResult.hidden = false;
  return true;
}

async function openSession(sessionId, options = {}) {
  const scope = options.scope ?? sessionScope();
  if (scope.conversationId === "" || scope.agentId === "") {
    const error = new PreviewRequestError(
      "INVALID_INPUT",
      "Session scope is incomplete",
    );
    if (!options.quiet) notify("error", friendlyError(error));
    throw error;
  }
  clearOpenSessionResult();
  const query = new URLSearchParams(scope);
  if (!options.quiet) clearNotification();
  try {
    const data = await apiRequest(
      `/api/sessions/${encodeURIComponent(sessionId)}?${query.toString()}`,
    );
    const recognized = renderOpenSession(data);
    if (!recognized)
      throw new PreviewRequestError(
        "INVALID_RESPONSE",
        "Open result has no session",
      );
    if (!options.quiet) notify("success", "Session open 读取成功。");
    return data;
  } catch (error) {
    if (!options.quiet) notify("error", friendlyError(error));
    throw error;
  }
}

function handleSessionsSubmit(event) {
  event.preventDefault();
  loadSessions().catch(() => undefined);
}

elements.refreshStatus.addEventListener("click", loadStatus);
elements.refreshAgents.addEventListener("click", () => {
  loadAgents().catch(() => undefined);
});
elements.loadMoreAgents.addEventListener("click", () => {
  loadAgents({ append: true }).catch(() => undefined);
});
elements.createAgentForm.addEventListener("submit", createAgent);
elements.scenarioForm.addEventListener("submit", runScenario);
elements.sessionsForm.addEventListener("submit", handleSessionsSubmit);
elements.loadMoreSessions.addEventListener("click", () => {
  loadSessions({ append: true }).catch(() => undefined);
});
elements.agentDisplayName.addEventListener("input", validateCreateAgentFields);
elements.scenarioAgentName.addEventListener("input", validateScenarioFields);
elements.scenarioTitle.addEventListener("input", validateScenarioFields);
for (const input of [elements.conversationId, elements.sessionAgentId]) {
  input.addEventListener("input", () => {
    if (
      sessionPageState.scope !== null ||
      sessionPageState.items.length !== 0 ||
      !elements.sessionOpenResult.hidden
    ) {
      clearSessionResults("查询范围已改变；请重新读取 Session。");
    }
  });
}

validateCreateAgentFields();
validateScenarioFields();
syncAgentListControls();
syncSessionListControls();

if (previewToken === null) {
  disableAuthenticatedControls(true);
  showAuthNotice("missing");
  setApiState("error", "缺少预览令牌");
} else {
  elements.authNotice.hidden = true;
  Promise.allSettled([loadStatus(), loadAgents()]).then((results) => {
    if (results.every((result) => result.status === "rejected")) {
      setApiState("error", "后端不可用");
    }
  });
}
