<script setup>
import { useRoute } from "vue-router";
import { computed, provide, ref } from "vue";
import { useViewportPanel } from "@/composables/useViewportPanel";
import AccountSidebar from "@/components/AccountSidebar.vue";
import StorePageHeading from "@/components/StorePageHeading.vue";
const route = useRoute();
const actionsTarget = ref(null), columns = ref(null);
const chatWorkspace = computed(() => route.path === '/messages' && route.query.view !== 'progress' && (
  route.query.tab === 'support' || ['all', 'conversations', 'private'].includes(route.query.filter) || route.query.afterSaleId || route.query.conversationId
));
provide('accountPageActions', actionsTarget);
useViewportPanel(columns);
</script>
<template>
  <section
    class="account-workspace"
    :class="{ 'account-workspace--messages': route.path === '/messages', 'account-workspace--chat': chatWorkspace }"
  >
    <StorePageHeading
      :title="
        route.path === '/favorites'
          ? '我的收藏'
          : route.path === '/messages'
            ? '我的消息'
            : route.meta.title
      "
    ><span ref="actionsTarget" class="account-heading-actions" /></StorePageHeading>
    <div ref="columns" class="account-columns">
      <AccountSidebar />
      <div class="account-content"><slot /></div>
    </div>
  </section>
</template>
