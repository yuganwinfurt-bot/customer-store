<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  storeUnread,
  storeCartCount,
  storeCategories,
} from "@/composables/useStoreState";
import { switchVersion } from "@/utils/storeNavigation";
import StoreIcon from "./StoreIcon.vue";
import StorePrimaryNavigation from "./StorePrimaryNavigation.vue";
import StoreUserMenu from "./StoreUserMenu.vue";
import StoreBadge from "./StoreBadge.vue";
const route = useRoute(),
  router = useRouter(),
  keyword = ref(String(route.query.q || ""));
watch(
  () => route.query.q,
  (value) => (keyword.value = String(value || "")),
);
function search() {
  router.push({
    path: "/categories",
    query: keyword.value.trim()
      ? { q: keyword.value.trim().slice(0, 100) }
      : {},
  });
}
</script>
<template>
  <div class="store-site-header">
    <div class="store-topbar">
      <div class="store-width">
        <span>欢迎来到优选商城</span>
        <nav aria-label="商城快捷导航">
          <router-link to="/orders">我的订单</router-link
          ><router-link to="/favorites">收藏夹</router-link
          ><router-link class="store-top-message" to="/messages"
            ><StoreIcon name="bell" />消息<StoreBadge
              :count="storeUnread" /></router-link
          ><router-link to="/help">帮助中心</router-link
          ><button @click="switchVersion(router, route, 'mini')">
            小程序商城 <span aria-hidden="true">↗</span></button
          ><StoreUserMenu />
        </nav>
      </div>
    </div>
    <div class="store-header store-width">
      <router-link to="/shop" class="store-brand"
        ><span
          ><strong>优选商城</strong><small>QUALITY STORE</small></span
        ></router-link
      >
      <form class="store-search" @submit.prevent="search">
        <StoreIcon name="search" /><input
          v-model="keyword"
          placeholder="搜索商品名称、分类或描述"
          aria-label="搜索商品"
        /><button type="submit">搜索商品</button>
      </form>
      <router-link to="/cart" class="store-cart-button"
        ><StoreIcon name="cart" />购物车<StoreBadge
          :count="storeCartCount"
          always
      /></router-link>
    </div>
    <StorePrimaryNavigation :categories="storeCategories" />
  </div>
</template>
