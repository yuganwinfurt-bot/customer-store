<script setup>
import { useRoute, useRouter } from "vue-router";
import { accountNavigation } from "@/config/accountNavigation";
import { openStoreSupport } from "@/composables/useStoreSupport";
import { storeUnread } from "@/composables/useStoreState";
import StoreIcon from "./StoreIcon.vue";
import StoreBadge from "./StoreBadge.vue";
const route = useRoute(),
  router = useRouter();
</script>
<template>
  <nav class="account-sidebar" aria-label="个人中心导航">
    <template
      v-for="entry in accountNavigation"
      :key="entry.path || entry.action"
      ><router-link
        v-if="entry.path"
        :to="entry.path"
        :class="{ active: route.path === entry.path }"
        ><StoreIcon :name="entry.icon" /><span>{{ entry.label }}</span
        ><StoreBadge
          v-if="entry.path === '/messages'"
          :count="storeUnread" /></router-link
      ><button v-else type="button" @click="openStoreSupport(router, route)">
        <StoreIcon :name="entry.icon" /><span>{{ entry.label }}</span>
      </button></template
    >
  </nav>
</template>
