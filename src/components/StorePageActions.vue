<script setup>
import { inject } from 'vue';
const target = inject('accountPageActions', null);
</script>
<template>
  <Teleport :to="target || 'body'" :disabled="!target">
    <div class="account-page-actions"><slot /></div>
  </Teleport>
</template>
