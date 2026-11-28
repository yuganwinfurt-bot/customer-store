<script setup>
import { useRouter } from "vue-router";
import {
  supportDialogOpen,
  closeStoreSupport,
} from "@/composables/useStoreSupport";
import { useSupportSession } from "@/composables/useSupportSession";
import CustomerSupportPanel from "./CustomerSupportPanel.vue";
import StoreIcon from "./StoreIcon.vue";
const router = useRouter(),
  { current } = useSupportSession();
function history() {
  closeStoreSupport();
  router.push({
    path: "/messages",
    query: {
      tab: "support",
      ...(current.value
        ? { supportConversationId: String(current.value.id) }
        : {}),
    },
  });
}
</script>
<template>
  <el-dialog
    v-model="supportDialogOpen"
    class="store-support-dialog"
    modal-class="store-support-overlay"
    width="min(680px,calc(100vw - 40px))"
    :show-close="false"
    :close-on-click-modal="false"
    align-center
    append-to-body
    ><template #header
      ><header class="store-support-title">
        <StoreIcon name="headset" />
        <h2>AI 智能客服</h2>
        <button
          type="button"
          aria-label="关闭客服弹窗"
          @click="closeStoreSupport"
        >
          <StoreIcon name="close" />
        </button></header></template
    ><CustomerSupportPanel compact :active="supportDialogOpen" /><template
      #footer
      ><button type="button" class="store-support-history" @click="history">
        在消息中心查看完整会话记录 <span aria-hidden="true">→</span>
      </button></template
    ></el-dialog
  >
</template>
