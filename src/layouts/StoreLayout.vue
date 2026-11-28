<script setup>
import { computed, onMounted, onUnmounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { mountStoreState, refreshStoreState } from "@/composables/useStoreState";
import { accountPaths } from "@/config/accountNavigation";
import {
  openStoreSupport,
  supportDialogOpen,
} from "@/composables/useStoreSupport";
import StoreHeader from "@/components/StoreHeader.vue";
import StoreFooter from "@/components/StoreFooter.vue";
import StoreSupportDialog from "@/components/StoreSupportDialog.vue";
import StoreIcon from "@/components/StoreIcon.vue";
import AccountLayout from "./AccountLayout.vue";
const route = useRoute(),
  router = useRouter(),
  account = computed(() => accountPaths.has(route.path));
let release;
onMounted(() => (release = mountStoreState(() => route.path)));
onUnmounted(() => release?.());
watch(() => route.path, () => refreshStoreState());
watch(
  () => route.query.support,
  async (value) => {
    if (value !== "open") return;
    openStoreSupport(router, route);
    const query = { ...route.query };
    delete query.support;
    await router.replace({ path: route.path, query, hash: route.hash });
  },
  { immediate: true },
);
</script>
<template>
  <div class="pc-store">
    <StoreHeader />
    <main class="store-body store-width">
      <div v-if="route.path !== '/shop'" class="store-page-trail">
        <router-link to="/shop">商城首页</router-link><span>/</span
        ><span>{{ route.meta.title }}</span>
      </div>
      <AccountLayout v-if="account"
        ><router-view v-slot="{ Component }"
          ><component
            :is="Component"
            :key="route.path" /></router-view></AccountLayout
      ><router-view v-else v-slot="{ Component }"
        ><component :is="Component" :key="route.path"
      /></router-view>
    </main>
    <StoreFooter /><button
      v-if="!supportDialogOpen && !['/messages', '/login', '/register'].includes(route.path)"
      type="button"
      class="store-support-float"
      @click="openStoreSupport(router, route)"
    >
      <StoreIcon name="headset" />AI 智能客服</button
    ><StoreSupportDialog />
  </div>
</template>
