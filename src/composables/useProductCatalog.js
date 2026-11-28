import { computed, ref, watch, onBeforeUnmount, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getStorefrontProducts } from "@/api/ecommerce";
import { restoreMallScroll } from "@/router";
const sorts = new Set([
  "default",
  "sales_desc",
  "sales_asc",
  "price_asc",
  "price_desc",
]);
export function useProductCatalog() {
  const route = useRoute(),
    router = useRouter(),
    products = ref([]),
    categories = ref([]),
    total = ref(0),
    page = ref(1),
    loading = ref(false);
  const selectedCategory = computed(() => String(route.query.category || "")),
    keyword = computed(() => String(route.query.q || "")),
    sort = computed(() =>
      sorts.has(route.query.sort) ? route.query.sort : "default",
    );
  let generation = 0;
  async function load(append = false) {
    const version = ++generation;
    loading.value = true;
    try {
      const result = await getStorefrontProducts({
        page: append ? page.value + 1 : 1,
        page_size: 12,
        keywords: keyword.value || undefined,
        category: selectedCategory.value || undefined,
        sort_by: sort.value,
      });
      if (version !== generation) return;
      products.value = append
        ? [...products.value, ...result.data.list]
        : result.data.list;
      categories.value = result.data.categories || [];
      total.value = result.data.total;
      page.value = append ? page.value + 1 : 1;
    } finally {
      if (version === generation) {
        loading.value = false;
        restoreMallScroll(route.fullPath);
      }
    }
  }
  onBeforeUnmount(() => generation++);
  function category(value) {
    router.push({
      path: "/categories",
      query: { ...route.query, category: value || undefined },
    });
  }
  async function showSort(value) {
    await router.replace({
      path: route.path,
      query: { ...route.query, sort: value === "default" ? undefined : value },
      hash: route.path === "/shop" ? "#all-products" : "",
    });
    if (route.path === "/shop") {
      await nextTick();
      document
        .getElementById("all-products")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }
  watch(
    () => [route.query.category, route.query.q, route.query.sort],
    () => load().catch(() => {}),
    { immediate: true },
  );
  return {
    products,
    categories,
    total,
    page,
    loading,
    selectedCategory,
    keyword,
    sort,
    load,
    category,
    showSort,
  };
}
