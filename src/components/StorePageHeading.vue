<script setup>
import { useCustomerRouter } from "@/utils/customerRouter";
defineProps({ title: String });
const router = useCustomerRouter();
</script>
<template>
  <header class="store-page-heading">
    <h1>{{ title }}</h1>
    <div>
      <slot /><button
        type="button"
        class="store-back"
        @click="router.back('/shop')"
      >
        返回上一页
      </button>
    </div>
  </header>
</template>
