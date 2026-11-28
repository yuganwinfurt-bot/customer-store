import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { SourceTextModule, SyntheticModule, createContext } from "node:vm";
import { ref } from "vue";

const source = await readFile(
  new URL("../src/composables/useSupportSession.js", import.meta.url),
  "utf8",
);

test("an older poll response cannot restore AI mode after a human request", async () => {
  let releasePoll;
  let waitingPoll = false;
  const delayed = new Promise(resolve => { releasePoll = resolve; });
  const c = await controller((method, path) => {
    if (path.endsWith('/human')) return {...record(1), handling_mode:'human_requested', ai_pending:false};
    if (waitingPoll && path.endsWith('/1')) return delayed;
    return path.endsWith('/conversations') ? [record(1)] : record(1);
  });
  const release = c.session.acquire();
  await c.session.ensureConversation();
  waitingPoll = true;
  const poll = [...c.intervals.values()][0]();
  await c.session.requestHuman();
  releasePoll({...record(1), ai_pending:true});
  await poll;
  assert.equal(c.session.current.value.handling_mode, 'human_requested');
  assert.equal(c.session.thinking.value, false);
  release();
});
function record(id, messages = []) {
  return {
    id,
    title: "真实接口形状的单元测试会话",
    handling_mode: "ai",
    conversation_closed: false,
    messages,
  };
}
async function controller(transport) {
  const events = new Map(),
    intervals = new Map(),
    calls = [];
  let token = "buyer-a",
    version = 0,
    nextTimer = 0,
    nextMessage = 0;
  const snapshot = () => ({ token, version });
  const context = createContext({
    window: {
      addEventListener: (k, fn) => events.set(k, fn),
      dispatchEvent() {},
    },
    document: { hidden: false },
    Event: class {},
    setInterval: (fn) => {
      intervals.set(++nextTimer, fn);
      return nextTimer;
    },
    clearInterval: (id) => intervals.delete(id),
  });
  const request = {
    get: async (path) => {
      calls.push(["GET", path]);
      return { data: await transport("GET", path, null, token) };
    },
    post: async (path, data) => {
      calls.push(["POST", path, data]);
      return { data: await transport("POST", path, data, token) };
    },
  };
  const deps = {
    vue: { ref },
    "@/utils/request": { default: request },
    "@/utils/auth": {
      authSnapshot: snapshot,
      getToken: () => token,
      isCurrentAuth: (s) => s?.token === token && s?.version === version,
    },
    "@/utils/clientMessageId": {
      newClientMessageId: () => `test-${++nextMessage}`,
    },
  };
  const module = new SourceTextModule(source, { context });
  await module.link(
    (name) =>
      new SyntheticModule(
        Object.keys(deps[name]),
        function () {
          for (const [key, value] of Object.entries(deps[name]))
            this.setExport(key, value);
        },
        { context },
      ),
  );
  await module.evaluate();
  return {
    session: module.namespace.useSupportSession(),
    calls,
    intervals,
    switchBuyer(value) {
      token = value;
      version++;
      events.get("commerce-auth-changed")?.({ detail: { reason: "identity" } });
    },
  };
}
test("popup and history share one poller; hiding preserves the current conversation and draft", async () => {
  const c = await controller((method, path) =>
    path.endsWith("/conversations") ? [record(1)] : record(1),
  );
  const a = c.session.acquire(),
    b = c.session.acquire();
  await c.session.ensureConversation();
  assert.equal(c.intervals.size, 1);
  assert.equal(c.session.current.value.id, 1);
  c.session.draft.value = "未发送的草稿";
  a();
  assert.equal(c.intervals.size, 1);
  b();
  assert.equal(c.intervals.size, 0);
  assert.equal(c.session.draft.value, "未发送的草稿");
  const again = c.session.acquire();
  await c.session.ensureConversation();
  assert.equal(c.session.current.value.id, 1);
  assert.equal(c.calls.filter((x) => x[0] === "POST").length, 0);
  again();
});
test("reopening an empty-history conversation does not create a second one", async () => {
  const c = await controller((method, path) =>
    path.endsWith("/conversations")
      ? method === "GET"
        ? []
        : record(7)
      : record(7),
  );
  const release = c.session.acquire();
  await c.session.ensureConversation();
  release();
  const again = c.session.acquire();
  await c.session.ensureConversation();
  assert.equal(
    c.calls.filter((x) => x[0] === "POST" && x[1].endsWith("/conversations"))
      .length,
    1,
  );
  again();
});
test("late replies from a previous buyer cannot populate the new buyer session", async () => {
  let resolveOld;
  const delayed = new Promise((resolve) => (resolveOld = resolve));
  const c = await controller((method, path, _data, token) =>
    path.endsWith("/conversations")
      ? token === "buyer-a"
        ? delayed
        : [record(2)]
      : record(2, [{ id: 20, content: "buyer-b" }]),
  );
  const release = c.session.acquire();
  c.switchBuyer("buyer-b");
  const resumed = c.session.ensureConversation();
  resolveOld([record(1)]);
  await resumed;
  assert.equal(c.session.current.value.id, 2);
  assert.equal(c.session.current.value.messages[0].content, "buyer-b");
  release();
});
test("retrying an interrupted send reuses its message ID and clears the draft only after success", async () => {
  let attempts = 0;
  const c = await controller((method, path, data) => {
    if (path.endsWith("/messages")) {
      if (!attempts++) throw new Error("isolated transport interruption");
      return { message: { id: 8, content: data.content }, ai_pending: false };
    }
    return path.endsWith("/conversations") ? [record(1)] : record(1);
  });
  const release = c.session.acquire();
  await c.session.ensureConversation();
  c.session.draft.value = "测试消息";
  await c.session.send();
  assert.equal(c.session.draft.value, "测试消息");
  await c.session.send();
  const sent = c.calls.filter((x) => x[1].endsWith("/messages"));
  assert.equal(sent[0][2].client_message_id, sent[1][2].client_message_id);
  assert.equal(c.session.draft.value, "");
  assert.equal(c.session.current.value.messages.length, 1);
  release();
});
