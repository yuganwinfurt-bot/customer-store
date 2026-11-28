<script setup>
import { ref, nextTick, watch, onMounted, onBeforeUnmount } from "vue";
import { isNearChatBottom, scrollChatToBottom } from '@/utils/chatScroll';
const props = defineProps({
  messages: { type: Array, default: () => [] },
  thinking: Boolean,
  mobile: Boolean,
});
const list = ref(null),
  content = ref(null),
  pinned = ref(true),
  unseen = ref(0);
let observer;
async function latest() {
  await nextTick();
  scrollChatToBottom(list.value);
  pinned.value = true;
  unseen.value = 0;
}
function scroll() {
  const e = list.value;
  if (!e) return;
  pinned.value = isNearChatBottom(e);
  if (pinned.value) unseen.value = 0;
}
watch(
  () => [props.messages.at(-1)?.id, props.thinking],
  async (next, old) => {
    await nextTick();
    if (!old || pinned.value) latest();
    else if (next[0] !== old[0]) unseen.value++;
  },
);
onMounted(() => {
  observer = new ResizeObserver(() => {
    if (pinned.value) latest();
  });
  if (content.value) observer.observe(content.value);
  if (list.value) observer.observe(list.value);
  latest();
});
onBeforeUnmount(() => observer?.disconnect());
defineExpose({ latest });
</script>
<template>
  <div class="support-message-wrap" :class="{ 'support-chat--mobile': mobile }">
    <div
      ref="list"
      class="support-panel__messages"
      @scroll="scroll"
      role="log"
      aria-label="客服聊天记录"
      aria-live="polite"
    >
      <div ref="content" class="support-message-content">
        <p v-if="!messages.length" class="support-panel__welcome">
          可以咨询商品、订单和售后问题，未解决时可申请人工协助。
        </p>
        <article
          v-for="message in messages"
          :key="message.id"
          class="support-panel__message"
          :class="{
            mine: message.sender_role === 'customer',
            system: message.sender_role === 'system',
          }"
        >
          <p v-if="message.sender_role === 'system'">{{ message.content }}</p>
          <template v-else
            ><span class="support-avatar">{{
              message.sender_role === "customer" ? "我" : "服"
            }}</span>
            <div class="support-bubble">
              <small>{{
                message.sender_role === "customer"
                  ? "我"
                  : message.sender_name || "客服"
              }}</small>
              <p>{{ message.content }}</p>
              <time>{{
                String(message.create_time || "")
                  .replace("T", " ")
                  .slice(0, 19)
              }}</time>
            </div></template
          >
        </article>
        <p v-if="thinking" class="support-panel__thinking" role="status">
          AI 客服正在回复…
        </p>
      </div>
    </div>
    <button v-if="!pinned" type="button" class="support-latest" @click="latest">
      {{ unseen ? `${unseen} 条新消息 · ` : "" }}回到最新 ↓
    </button>
  </div>
</template>
<style scoped>
.support-message-wrap {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: #f2f7f5;
  --chat-mine: #e2f2ed;
  --chat-avatar: #148b7d;
  --chat-border: #cce3dc;
}
.support-panel__messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-anchor: none;
  scrollbar-width: thin;
}
.support-message-content {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px 18px 26px;
}
.support-panel__welcome {
  margin: 0;
  padding: 16px;
  border-radius: 8px;
  background: white;
  line-height: 1.8;
  color: #748881;
  font-size: 14px;
}
.support-panel__message {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  min-width: 0;
}
.support-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #fff;
  color: #148b7d;
  font-size: 12px;
}
.support-bubble {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: calc(100% - 48px);
  min-width: 0;
}
.support-bubble small {
  font-size: 11px;
  color: #8a9994;
}
.support-bubble > p {
  margin: 0;
  padding: 10px 13px;
  border: 1px solid #e5ede9;
  border-radius: 2px 10px 10px;
  background: #fff;
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: #30443e;
}
.support-bubble time {
  font-size: 10px;
  color: #94a29c;
}
.support-panel__message.mine {
  flex-direction: row-reverse;
}
.mine .support-bubble {
  align-items: flex-end;
}
.mine .support-bubble > p {
  background: var(--chat-mine);
  border-color: var(--chat-border);
  border-radius: 10px 2px 10px 10px;
}
.mine .support-avatar {
  background: var(--chat-avatar);
  color: white;
}
.support-panel__message.system {
  justify-content: center;
  padding: 0 16px;
}
.system > p {
  font-size: 11px;
  background: #e7eeeb;
  color: #89978f;
  padding: 5px 9px;
  border-radius: 5px;
  white-space: pre-wrap;
}
.support-panel__thinking {
  font-size: 13px;
  color: #148b7d;
}
.support-latest {
  position: absolute;
  right: 14px;
  bottom: 12px;
  border: 1px solid #cde1d9;
  border-radius: 16px;
  background: white;
  color: #148b7d;
  padding: 7px 12px;
}
.support-chat--mobile {
  background: #f5f6f8;
  --chat-mine: #ffede4;
  --chat-avatar: #f2bfa5;
  --chat-border: #f6dccc;
}
.support-chat--mobile .support-message-content {
  gap: 20px;
  padding: 18px 14px 28px;
}
.support-chat--mobile .support-avatar {
  color: #c4a6b4;
}
.support-chat--mobile .mine .support-avatar {
  color: white;
}
.support-chat--mobile .support-bubble small {
  font-size: 10px;
}
.support-chat--mobile .support-bubble time {
  font-size: 9px;
}

/* Existing mini-store chat appearance. */
.support-message-wrap.support-chat--mobile {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: #f5f6f8;
}
.support-chat--mobile .support-panel__messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-anchor: none;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  scrollbar-width: thin;
}
.support-chat--mobile .support-message-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 18px 14px 28px;
}
.support-chat--mobile .support-panel__welcome {
  padding: 16px;
  border-radius: 12px;
  background: #fff;
  line-height: 1.85;
  font-size: 13px;
  color: #8999a6;
}
.support-chat--mobile .support-panel__message {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  min-width: 0;
}
.support-chat--mobile .support-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #fff;
  color: #c4a6b4;
  font-size: 12px;
}
.support-chat--mobile .support-bubble {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: calc(100% - 48px);
  min-width: 0;
}
.support-chat--mobile .support-bubble small {
  font-size: 10px;
  color: #a1acb7;
}
.support-chat--mobile .support-bubble > p {
  margin: 0;
  padding: 10px 13px;
  border: 1px solid #edf0f3;
  border-radius: 2px 12px 12px;
  background: #fff;
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: #405463;
}
.support-chat--mobile .support-bubble time {
  font-size: 9px;
  color: #aeb7bf;
}
.support-chat--mobile .support-panel__message.mine {
  flex-direction: row-reverse;
}
.support-chat--mobile .mine .support-bubble {
  align-items: flex-end;
}
.support-chat--mobile .mine .support-bubble > p {
  background: #ffede4;
  border-color: #f6dccc;
  border-radius: 12px 2px 12px 12px;
}
.support-chat--mobile .mine .support-avatar {
  background: #f2bfa5;
  color: #fff;
}
.support-chat--mobile .support-panel__message.system {
  justify-content: center;
  padding: 0 16px;
}
.support-chat--mobile .support-panel__message.system > p {
  max-width: 100%;
  padding: 5px 9px;
  border-radius: 5px;
  background: #eaeef2;
  color: #9aa6b1;
  font-size: 10px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 0;
  text-align: center;
}
.support-chat--mobile .support-panel__thinking {
  font-size: 11px;
  color: #cca38b;
  margin: 0;
}
.support-chat--mobile .support-latest {
  position: absolute;
  bottom: 12px;
  right: 12px;
  padding: 8px 12px;
  border: 1px solid #f1d7c8;
  border-radius: 18px;
  background: #fff;
  color: #c59275;
  font-size: 11px;
  box-shadow: 0 2px 10px #9f765617;
}
</style>
