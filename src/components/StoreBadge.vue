<script setup>
defineProps({ count: { type: Number, default: 0 }, always: Boolean });
</script>
<template>
  <b v-if="count > 0 || always" class="store-badge">{{
    count > 99 ? "99+" : count
  }}</b>
</template>
