<script setup>
import StoreIcon from "./StoreIcon.vue";
defineProps({
  title: { type: String, default: "暂无内容" },
  description: String,
});
</script>
<template>
  <section class="store-empty" role="status">
    <StoreIcon name="box" />
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
    <slot />
  </section>
</template>
