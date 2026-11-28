<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useUser } from "@/utils/user";
import { logout } from "@/utils/auth";
import { getCustomerOrders, getFavorites } from "@/api/customer";
import { storeUnread } from "@/composables/useStoreState";
import { openStoreSupport } from "@/composables/useStoreSupport";
import { matchesOrderStatus } from "@/utils/orderFilters";
import StoreIcon from "@/components/StoreIcon.vue";
import StoreBadge from "@/components/StoreBadge.vue";
const router = useRouter(),
  route = useRoute(),
  { userInfo } = useUser(),
  orders = ref([]),
  favoriteCount = ref(0);
const orderLinks = [
  ["clock", "待付款", "unpaid"],
  ["box", "待发货", "paid"],
  ["truck", "待收货", "shipped"],
  ["star", "待评价", "review"],
  ["refresh", "售后", "after_sale"],
];
const shortcuts = [
  ["heart", "我的收藏", "/favorites"],
  ["bell", "我的消息", "/messages"],
  ["ticket", "优惠团购", "/offers"],
  ["pin", "收货地址", "/addresses"],
  ["edit", "意见反馈", "/feedback"],
  ["info", "公告与帮助", "/help"],
  ["headset", "联系客服", null],
];
function exit() {
  logout();
  router.replace("/login");
}
function count(status) {
  return orders.value.filter((o) =>
    matchesOrderStatus(
      o,
      status,
      (x) => !x.reviewed && !x.review_expired && x.status === "completed",
    ),
  ).length;
}
onMounted(async () => {
  const [o, f] = await Promise.allSettled([
    getCustomerOrders(),
    getFavorites(),
  ]);
  if (o.status === "fulfilled") orders.value = o.value.data.list || [];
  if (f.status === "fulfilled") favoriteCount.value = f.value.data.list.length;
});
</script>
<template>
  <div class="account-home">
    <section class="account-user-card">
      <div class="account-avatar">
        <StoreImage v-if="userInfo?.avatar" :src="userInfo.avatar" /><StoreIcon
          v-else
          name="user"
        />
      </div>
      <div>
        <h2>{{ userInfo?.name || userInfo?.username }}</h2>
        <p>{{ userInfo?.username }}</p>
      </div>
      <router-link to="/profile" class="store-outline-button"
        >编辑资料</router-link
      >
    </section>
    <section class="account-orders content-card">
      <header>
        <h2>我的订单</h2>
        <router-link to="/orders"
          >全部订单 <span aria-hidden="true">›</span></router-link
        >
      </header>
      <nav>
        <router-link
          v-for="entry in orderLinks"
          :key="entry[2]"
          :to="{ path: '/orders', query: { status: entry[2] } }"
          ><span
            ><StoreIcon :name="entry[0]" /><StoreBadge
              :count="count(entry[2])" /></span
          >{{ entry[1] }}</router-link
        >
      </nav>
    </section>
    <section class="account-shortcuts">
      <template v-for="entry in shortcuts" :key="entry[1]"
        ><router-link v-if="entry[2]" :to="entry[2]"
          ><span
            ><StoreIcon :name="entry[0]" /><StoreBadge
              v-if="entry[2] === '/messages'"
              :count="storeUnread"
            /><small v-if="entry[2] === '/favorites' && favoriteCount">{{
              favoriteCount
            }}</small></span
          >{{ entry[1] }}</router-link
        ><button v-else type="button" @click="openStoreSupport(router, route)">
          <StoreIcon name="headset" />{{ entry[1] }}
        </button></template
      >
    </section>
    <section class="account-security content-card">
      <div>
        <span>个人资料与账号安全</span
        ><router-link class="store-outline-button" to="/profile"
          >管理</router-link
        ><router-link to="/password">修改密码</router-link>
      </div>
      <footer>
        <button type="button" @click="exit">切换买家账号</button
        ><button type="button" @click="exit">退出登录</button>
      </footer>
    </section>
  </div>
</template>
