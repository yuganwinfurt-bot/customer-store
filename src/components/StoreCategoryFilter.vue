<script setup>
import { ref, computed } from "vue";
const props = defineProps({
  categories: Array,
  selected: String,
  sort: String,
});
defineEmits(["category", "sort"]);
const expanded = ref(false),
  visible = computed(() =>
    expanded.value
      ? props.categories
      : [
          ...new Set([
            ...(props.categories || []).slice(0, 8),
            ...(props.selected ? [props.selected] : []),
          ]),
        ],
  );
</script>
<template>
  <div class="store-catalog-toolbar">
    <h2>全部商品</h2>
    <el-select
      :model-value="sort"
      aria-label="商品排序"
      @update:model-value="$emit('sort', $event)"
      ><el-option label="综合排序" value="default" /><el-option
        label="销量从高到低"
        value="sales_desc" /><el-option
        label="价格从低到高"
        value="price_asc" /><el-option label="价格从高到低" value="price_desc"
    /></el-select>
  </div>
  <nav class="store-filter" aria-label="商品分类">
    <button
      type="button"
      :class="{ active: !selected }"
      @click="$emit('category', '')"
    >
      全部</button
    ><button
      v-for="item in visible"
      :key="item"
      type="button"
      :class="{ active: selected === item }"
      @click="$emit('category', item)"
    >
      {{ item }}</button
    ><button
      v-if="categories?.length > 8"
      type="button"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? "收起分类" : "更多分类" }}
    </button>
  </nav>
</template>
