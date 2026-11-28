<script setup>
defineProps({ title: String, description: String });
</script>
<template>
  <section class="content-card account-form-panel">
    <header v-if="title || description" class="account-form-intro">
      <h2 v-if="title">{{ title }}</h2>
      <p v-if="description">{{ description }}</p>
    </header>
    <slot />
  </section>
</template>
