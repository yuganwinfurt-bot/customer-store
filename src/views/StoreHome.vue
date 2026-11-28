<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { getStorefrontProducts } from "@/api/ecommerce";
import { mallPortal, mallTopicProducts, mallActivity } from "@/api/mall";
import { addCartItem } from "@/api/customer";
import { getToken } from "@/utils/auth";
import { useUser } from "@/utils/user";
import StoreIcon from "@/components/StoreIcon.vue";
import {useProductCatalog} from "@/composables/useProductCatalog";
import {openStoreSupport} from "@/composables/useStoreSupport";
import StoreProductCard from "@/components/StoreProductCard.vue";
const route = useRoute(),
  router = useRouter(),
  { userInfo } = useUser();
const highlights = ref([]),
  portal = ref({});
const topicVisible = ref(false),
  topicProducts = ref([]),
  topicName = ref(""),
  topicLoading = ref(false);
const {products,categories,total,page,loading,selectedCategory,keyword,sort,load,category,showSort}=useProductCatalog()
const hot = computed(() =>
  [...highlights.value]
    .sort((a, b) => Number(b.sold_quantity) - Number(a.sold_quantity))
    .slice(0, 4),
);
const illustrated = computed(() => highlights.value.filter((p) => p.image_url));
const promos = computed(() => [
  {
    title: portal.value.coupons?.length ? "限时特惠" : "精选优惠",
    subtitle: "查看商家商品优惠",
    tone: "peach",
    product: [...illustrated.value].sort(
      (a, b) => Number(b.discount_percent) - Number(a.discount_percent),
    )[0],
    sort: "price_asc",
  },
  {
    title: "新品上市",
    subtitle: "探索店铺上架好物",
    tone: "mint",
    product: illustrated.value[0],
    sort: "default",
  },
  {
    title: "人气热销",
    subtitle: "看看大家都在买什么",
    tone: "blue",
    product: [...illustrated.value].sort(
      (a, b) => Number(b.sold_quantity) - Number(a.sold_quantity),
    )[0],
    sort: "sales_desc",
  },
]);
async function add(product) {
  if (!getToken()) {
    router.push({ path: "/login", query: { next: "/shop" } });
    return;
  }
  if (product.has_variants) {
    router.push(`/products/${product.id}?from=store`);
    return;
  }
  try {
    await addCartItem(product.id);
    window.dispatchEvent(new Event("customer-cart-updated"));
    ElMessage.success("已加入购物车");
  } catch {}
}
function ad(ad) {
  if (ad.product_id) {
    router.push(`/products/${ad.product_id}?from=store`);
    return;
  }
  if (!ad.link) return;
  try {
    const url = new URL(ad.link, window.location.origin);
    if (url.origin === window.location.origin) {
      router.push(url.pathname + url.search);
      return;
    }
    if (["http:", "https:"].includes(url.protocol))
      window.open(url.href, "_blank", "noopener,noreferrer");
  } catch {}
}
async function topic(t) {
  topicName.value = t.name;
  topicProducts.value = [];
  topicVisible.value = true;
  topicLoading.value = true;
  try {
    topicProducts.value = (await mallTopicProducts(t.id)).data.list;
  } catch {
  } finally {
    topicLoading.value = false;
  }
}
function coupon() {
  router.push("/offers");
}
watch(
  keyword,
  (value) => {
    if (value && getToken())
      mallActivity({ kind: "search", keyword: value.slice(0, 100) }).catch(
        () => {},
      );
  },
  { immediate: true },
);

onMounted(async () => {

  const [p, h] = await Promise.allSettled([
    mallPortal(),
    getStorefrontProducts({ page: 1, page_size: 100, sort_by: "default" }),
  ]);
  if (p.status === "fulfilled") portal.value = p.value.data;
  if (h.status === "fulfilled") highlights.value = h.value.data.list;
});

</script>
<template>
  <div class="store-home">
    <section class="store-home-hero">
      <aside class="store-categories">
        <button
          v-for="name in categories.slice(0, 9)"
          :key="name"
          @click="category(name)"
        >
          <StoreIcon name="bag" /><span>{{ name }}</span
          ><StoreIcon name="arrow" /></button
        ><button @click="category('')">
          <StoreIcon name="grid" /><span>全部分类</span
          ><StoreIcon name="arrow" />
        </button>
      </aside>
      <div class="store-campaign">
        <el-carousel
          v-if="portal.ads?.length"
          height="354px"
          :interval="5000"
          :autoplay="portal.ads.length > 1"
          arrow="hover"
          ><el-carousel-item v-for="banner in portal.ads" :key="banner.id"
            ><button class="store-campaign-slide" @click="ad(banner)">
              <StoreImage
                v-if="banner.image_url"
                :src="banner.image_url"
                :alt="banner.name"
              /><span
                ><small>店铺精选 · 品质生活</small
                ><strong>{{ banner.name }}</strong
                ><em>进店看看 <StoreIcon name="arrow" /></em
              ></span></button></el-carousel-item
        ></el-carousel>
        <div v-else class="store-campaign-fallback">
          <StoreIcon name="bag" />
          <p>优选好物，轻松生活</p>
          <button @click="category('')">浏览全部商品</button>
        </div>
      </div>
      <aside class="store-welcome">
        <StoreIcon class="welcome-avatar" name="user" /><strong>{{
          userInfo
            ? `你好，${userInfo.name || userInfo.username}`
            : "欢迎来到优选商城"
        }}</strong>
        <p>
          {{ userInfo ? "欢迎开启品质生活" : "登录后管理订单、收藏与售后" }}
        </p>
        <router-link v-if="!userInfo" to="/login" class="welcome-login"
          >买家登录 / 注册</router-link
        >
        <div class="store-shortcuts">
          <router-link
            v-for="link in [
              ['box', '我的订单', '/orders'],
              ['heart', '商品收藏', '/favorites'],
              ['ticket', '优惠团购', '/offers'],
              ['headset', '售后服务', '/messages'],
            ]"
            :key="link[0]"
            :to="link[2]"
            ><StoreIcon :name="link[0]" /><span>{{
              link[1]
            }}</span></router-link
          >
        </div>
        <button type="button" @click="openStoreSupport(router,route)" class="store-ai-guide"
          ><StoreIcon name="spark" />AI 智能导购</button
        >
      </aside>
    </section>
    <section
      v-if="portal.coupons?.length || portal['group-rules']?.length"
      class="store-benefits"
    >
      <div v-for="c in (portal.coupons || []).slice(0, 3)" :key="c.id">
        <StoreIcon name="ticket" /><span
          ><strong>{{ c.name }}</strong
          ><small
            >满 ¥{{ Number(c.min_amount).toFixed(0) }} 减 ¥{{
              Number(c.discount).toFixed(0)
            }}</small
          ></span
        ><button @click="coupon">去领券</button>
      </div>
      <router-link
        v-if="portal['group-rules']?.length"
        to="/offers"
        class="store-group-entry"
        ><StoreIcon name="user" />{{ portal["group-rules"][0].name }}
        <span>查看拼团 →</span></router-link
      >
    </section>
    <section class="store-promo-strip">
      <button
        v-for="p in promos"
        :key="p.title"
        :class="p.tone"
        @click="showSort(p.sort)"
      >
        <section>
          <h2>{{ p.title }}</h2>
          <p>{{ p.subtitle }}</p>
          <span>立即选购 <StoreIcon name="arrow" /></span>
        </section>
        <StoreImage
          v-if="p.product?.image_url"
          :src="p.product.image_url"
          :alt="p.product.name"
          loading="lazy"
        />
      </button>
    </section>
    <section class="store-section">
      <header>
        <h2>热门推荐 <small>根据真实销量精选</small></h2>
        <button @click="showSort('sales_desc')">
          查看更多 <StoreIcon name="arrow" />
        </button>
      </header>
      <div class="store-goods-grid">
        <StoreProductCard
          v-for="p in hot"
          :key="p.id"
          :product="p"
          @add="add"
        />
      </div>
      <el-empty v-if="!hot.length && !loading" description="暂无在售商品" />
    </section>
    <section v-if="portal.topics?.length" class="store-section">
      <header>
        <h2>品质生活专区</h2>
        <span>店铺专题 · 发现更多</span>
      </header>
      <div class="store-topics">
        <button
          v-for="t in portal.topics.slice(0, 3)"
          :key="t.id"
          @click="topic(t)"
        >
          <section>
            <strong>{{ t.name }}</strong>
            <p>{{ t.content }}</p>
            <span>进入专区 <StoreIcon name="arrow" /></span>
          </section>
          <StoreImage
            v-if="t.image_url"
            :src="t.image_url"
            :alt="t.name"
            loading="lazy"
          />
        </button>
      </div>
    </section>
    <section id="all-products" class="store-section" v-loading="loading">
      <header>
        <h2>{{ keyword ? `“${keyword}”搜索结果` : "全部商品" }}</h2>
        <div class="store-sort">
          <span>共 {{ total }} 件商品</span
          ><el-select v-model="sort" aria-label="商品排序方式" @change="load()"
            ><el-option label="综合排序" value="default" /><el-option
              label="销量从高到低"
              value="sales_desc" /><el-option
              label="价格从低到高"
              value="price_asc" /><el-option
              label="价格从高到低"
              value="price_desc"
          /></el-select>
        </div>
      </header>
      <div class="store-filter">
        <button :class="{ active: !selectedCategory }" @click="category('')">
          全部</button
        ><button
          v-for="c in categories"
          :key="c"
          :class="{ active: selectedCategory === c }"
          @click="category(c)"
        >
          {{ c }}
        </button>
      </div>
      <div class="store-goods-grid">
        <StoreProductCard
          v-for="p in products"
          :key="p.id"
          :product="p"
          @add="add"
        />
      </div>
      <el-empty
        v-if="!loading && !products.length"
        description="暂时没有符合条件的商品"
      /><button
        v-if="products.length < total"
        class="store-load-more"
        :disabled="loading"
        @click="load(true)"
      >
        {{ loading ? "加载中…" : "加载更多商品" }}
      </button>
    </section>
    <el-dialog v-model="topicVisible" :title="topicName" width="min(840px,92vw)"
      ><div class="store-goods-grid" v-loading="topicLoading">
        <StoreProductCard
          v-for="p in topicProducts"
          :key="p.id"
          :product="p"
          @add="() => router.push(`/products/${p.id}`)"
        />
      </div>
      <el-empty
        v-if="!topicLoading && !topicProducts.length"
        description="专题暂未关联在售商品"
    /></el-dialog>
  </div>
</template>
