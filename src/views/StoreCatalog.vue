<script setup>
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { useProductCatalog } from "@/composables/useProductCatalog";
import { getToken } from "@/utils/auth";
import { addCartItem } from "@/api/customer";
import StoreProductCard from "@/components/StoreProductCard.vue";
import StoreCategoryFilter from "@/components/StoreCategoryFilter.vue";
import StorePageHeading from "@/components/StorePageHeading.vue";
import StoreEmpty from "@/components/StoreEmpty.vue";
const router = useRouter(),
  route = useRoute(),
  {
    products,
    categories,
    total,
    loading,
    selectedCategory,
    keyword,
    sort,
    load,
    category,
    showSort,
  } = useProductCatalog();
async function add(product) {
  if (!getToken())
    return router.push({ path: "/login", query: { next: route.fullPath } });
  if (product.has_variants || product.variants?.length)
    return router.push(`/products/${product.id}`);
  try {
    await addCartItem(product.id);
    window.dispatchEvent(new Event("customer-cart-updated"));
    ElMessage.success("已加入购物车");
  } catch {}
}
</script>
<template>
  <section class="store-catalog">
    <StorePageHeading
      :title="keyword ? `搜索结果：${keyword}` : '商品分类'"
    /><StoreCategoryFilter
      :categories="categories"
      :selected="selectedCategory"
      :sort="sort"
      @category="category"
      @sort="showSort"
    />
    <section class="store-goods-grid" v-loading="loading">
      <StoreProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        @add="add"
      />
    </section>
    <StoreEmpty
      v-if="!products.length && !loading"
      title="暂无符合条件的商品"
      description="试试其他分类或搜索词。"
    /><button
      v-if="products.length < total"
      type="button"
      class="store-load-more"
      :disabled="loading"
      @click="load(true)"
    >
      {{ loading ? "正在加载…" : "加载更多商品" }}
    </button>
  </section>
</template>
