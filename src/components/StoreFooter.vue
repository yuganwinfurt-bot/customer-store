<script setup>
import { useRoute, useRouter } from "vue-router";
import { switchVersion } from "@/utils/storeNavigation";
import { openStoreSupport } from "@/composables/useStoreSupport";
import StoreIcon from "./StoreIcon.vue";
const route = useRoute(),
  router = useRouter();
const groups = [
  [
    "购物指南",
    ["/help#shopping", "购物流程"],
    ["/help#payment", "支付方式"],
    ["/orders", "订单查询"],
  ],
  [
    "售后服务",
    ["/orders?status=after_sale", "退换货申请"],
    ["/messages?filter=conversations", "售后进度"],
    ["/help#service", "服务说明"],
  ],
  [
    "关于商城",
    ["/help#about", "平台介绍"],
    ["/help", "公告与帮助"],
    ["/feedback", "意见反馈"],
  ],
];
</script>
<template>
  <footer class="store-footer">
    <div class="store-width">
      <div class="store-guarantees store-footer-grid">
        <div
          v-for="entry in [
            ['shield', '品质保障', '精选优质商品'],
            ['truck', '便捷配送', '物流配送服务'],
            ['refresh', '售后保障', '完善售后服务'],
            ['headset', '智能客服', '在线咨询服务'],
          ]"
          :key="entry[0]"
        >
          <StoreIcon :name="entry[0]" />
          <section>
            <strong>{{ entry[1] }}</strong>
            <p>{{ entry[2] }}</p>
          </section>
        </div>
      </div>
      <div class="store-footer-links store-footer-grid">
        <section v-for="group in groups" :key="group[0]">
          <strong>{{ group[0] }}</strong
          ><router-link
            v-for="entry in group.slice(1)"
            :key="entry[0]"
            :to="entry[0]"
            >{{ entry[1] }}</router-link
          >
        </section>
        <section>
          <strong>联系我们</strong
          ><button @click="openStoreSupport(router, route)">智能客服</button
          ><button @click="openStoreSupport(router, route)">人工客服</button
          ><button @click="switchVersion(router, route, 'mini')">
            小程序商城
          </button>
        </section>
      </div>
      <p class="store-copyright">© 优选商城</p>
    </div>
  </footer>
</template>
