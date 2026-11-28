import { ref } from "vue";
import request from "@/utils/request";
import { authSnapshot, getToken, isCurrentAuth } from "@/utils/auth";
import { newClientMessageId } from "@/utils/clientMessageId";
const current = ref(null),
  conversations = ref([]),
  draft = ref(""),
  loading = ref(false),
  sending = ref(false),
  thinking = ref(false),
  starting = ref(false),
  requestingHuman = ref(false),
  closing = ref(false),
  error = ref(""),
  aiError = ref("");
let generation = 0,
  polling = false,
  timer,
  consumers = 0,
  pendingSend = null,
  initializing;
const url = (id, suffix = "") =>
  `/api/customer/support/conversations/${id}${suffix}`;
function updated() {
  window.dispatchEvent(new Event("customer-messages-updated"));
}
function valid(session, version) {
  return isCurrentAuth(session) && version === generation;
}
async function refreshList() {
  const session = authSnapshot(),
    r = await request.get("/api/customer/support/conversations");
  if (isCurrentAuth(session)) conversations.value = r.data || [];
  return conversations.value;
}
async function selectConversation(id) {
  const session = authSnapshot(),
    version = ++generation;
  loading.value = true;
  error.value = "";
  try {
    const r = await request.get(url(id));
    if (!valid(session, version)) return;
    if (current.value?.id !== id) draft.value = "";
    current.value = r.data;
    thinking.value = !!r.data.ai_pending;
    aiError.value = r.data.ai_error || "";
    updated();
  } catch (e) {
    if (valid(session, version) && !e.authHandled)
      error.value = e.userMessage || e.message || "读取会话失败";
  } finally {
    if (valid(session, version)) loading.value = false;
  }
}
async function startConversation() {
  if (starting.value) return;
  starting.value = true;
  const session = authSnapshot();
  try {
    const r = await request.post("/api/customer/support/conversations");
    if (!isCurrentAuth(session)) return;
    await selectConversation(r.data.id);
    await refreshList();
  } catch (e) {
    if (isCurrentAuth(session) && !e.authHandled)
      error.value = e.userMessage || e.message || "创建咨询失败";
  } finally {
    starting.value = false;
  }
}
async function ensureConversation(id) {
  if (!getToken()) return;
  if (initializing) {
    await initializing;
    if (!getToken()) return;
    if (id && current.value?.id !== id) await selectConversation(id);
    else if (!current.value) return ensureConversation();
    return;
  }
  const owner = authSnapshot();
  initializing = (async () => {
    await refreshList();
    if (!isCurrentAuth(owner)) return;
    if (id) {
      await selectConversation(id);
      return;
    }
    if (current.value) {
      await selectConversation(current.value.id);
      return;
    }
    const active = conversations.value.find((x) => !x.conversation_closed);
    if (active) await selectConversation(active.id);
    else await startConversation();
  })()
    .catch((e) => {
      if (!e.authHandled)
        error.value = e.userMessage || e.message || "读取咨询失败";
    })
    .finally(() => (initializing = null));
  return initializing;
}
async function send() {
  const content = draft.value.trim(),
    id = current.value?.id;
  if (
    !content ||
    !id ||
    sending.value ||
    thinking.value ||
    closing.value ||
    current.value.conversation_closed
  )
    return;
  const session = authSnapshot(),
    version = ++generation;
  const reuse =
    pendingSend?.conversationId === id && pendingSend.content === content;
  const clientId = reuse ? pendingSend.id : newClientMessageId();
  pendingSend = { conversationId: id, content, id: clientId };
  sending.value = true;
  error.value = "";
  try {
    const r = await request.post(url(id, "/messages"), {
      content,
      client_message_id: clientId,
    });
    if (!valid(session, version) || current.value?.id !== id) return;
    pendingSend = null;
    if (!current.value.messages.some((x) => x.id === r.data.message.id))
      current.value.messages.push(r.data.message);
    if (draft.value.trim() === content) draft.value = "";
    thinking.value = !!r.data.ai_pending;
    updated();
    await refreshList();
  } catch (e) {
    if (valid(session, version) && !e.authHandled)
      error.value = e.userMessage || e.message || "发送失败，请重试";
  } finally {
    sending.value = false;
  }
}
async function requestHuman() {
  if (!current.value || requestingHuman.value) return;
  const session = authSnapshot(),
    version = ++generation;
  requestingHuman.value = true;
  try {
    const r = await request.post(url(current.value.id, "/human"), {
      reason: "对AI回答不满意，希望人工客服协助",
    });
    if (!valid(session, version)) return;
    current.value = r.data;
    thinking.value = false;
    error.value = "";
    aiError.value = "";
    await refreshList();
    updated();
  } catch (e) {
    if (valid(session, version) && !e.authHandled)
      error.value = e.userMessage || e.message || "申请人工失败";
  } finally {
    requestingHuman.value = false;
  }
}
async function endConversation() {
  if (!current.value || closing.value) return;
  const session = authSnapshot(),
    version = ++generation;
  closing.value = true;
  try {
    const r = await request.post(url(current.value.id, "/close"), {
      reason: "买家结束本次咨询",
    });
    if (!valid(session, version)) return;
    current.value = r.data;
    thinking.value = false;
    error.value = "";
    aiError.value = "";
    await refreshList();
    updated();
  } catch (e) {
    if (valid(session, version) && !e.authHandled)
      error.value = e.userMessage || e.message || "结束会话失败";
  } finally {
    closing.value = false;
  }
}
async function retryAI() {
  if (!current.value || thinking.value || current.value.conversation_closed)
    return;
  const session = authSnapshot(),
    version = ++generation;
  try {
    const r = await request.post(url(current.value.id, "/ai-prepare"));
    if (!valid(session, version)) return;
    thinking.value = !!r.data.ai_pending;
    error.value = "";
    aiError.value = "";
  } catch (e) {
    if (valid(session, version) && !e.authHandled)
      error.value = e.userMessage || e.message || "重试失败";
  }
}
async function poll() {
  if (
    !getToken() ||
    document.hidden ||
    !current.value ||
    loading.value ||
    polling ||
    sending.value ||
    closing.value ||
    requestingHuman.value
  )
    return;
  polling = true;
  const session = authSnapshot(),
    version = generation,
    id = current.value.id;
  try {
    const r = await request.get(url(id));
    if (!valid(session, version) || current.value?.id !== id) return;
    const changed =
      current.value.messages.at(-1)?.id !== r.data.messages.at(-1)?.id;
    current.value = r.data;
    thinking.value = !!r.data.ai_pending;
    aiError.value = r.data.ai_error || "";
    if (changed) updated();
  } catch {
  } finally {
    polling = false;
  }
}
function acquire(id) {
  consumers++;
  if (!timer) timer = setInterval(poll, 3500);
  ensureConversation(id);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    consumers = Math.max(0, consumers - 1);
    if (!consumers) {
      clearInterval(timer);
      timer = null;
    }
  };
}
let ownerToken = getToken();
window.addEventListener("commerce-auth-changed", () => {
  if (getToken() !== ownerToken) {
    ownerToken = getToken();
    generation++;
    current.value = null;
    conversations.value = [];
    draft.value = "";
    thinking.value = false;
    loading.value = false;
    sending.value = false;
    starting.value = false;
    requestingHuman.value = false;
    closing.value = false;
    error.value = "";
    aiError.value = "";
    pendingSend = null;
  }
});
export function useSupportSession() {
  return {
    current,
    conversations,
    draft,
    loading,
    sending,
    thinking,
    starting,
    requestingHuman,
    closing,
    error,
    aiError,
    acquire,
    ensureConversation,
    selectConversation,
    startConversation,
    send,
    requestHuman,
    endConversation,
    retryAI,
  };
}
