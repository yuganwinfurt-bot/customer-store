<script setup>
defineProps({ filters: Array, active: String });
defineEmits(["select"]);
</script>
<template>
  <nav class="store-message-filters" aria-label="消息类型">
    <button
      v-for="entry in filters"
      :key="entry.key"
      type="button"
      :class="{ active: active === entry.key }"
      @click="$emit('select', entry.key)"
    >
      {{ entry.label }} <small>{{ entry.count }}</small></button
    ><span v-if="$slots.default" class="store-message-filter-actions"
      ><slot
    /></span>
  </nav>
</template>
