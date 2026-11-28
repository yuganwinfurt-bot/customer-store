<script setup>
import StoreIcon from "./StoreIcon.vue";
defineProps({ product: Object, busy: Boolean, unavailable: Boolean });
defineEmits(["add", "remove"]);
</script>
<template>
  <article class="store-good">
    <router-link
      :to="`/products/${product.id}?from=store`"
      class="store-good-image"
      ><StoreImage
        :src="product.image_url"
        :alt="product.name"
        loading="lazy"
      /><small v-if="product.has_variants">多规格</small></router-link
    >
    <div class="store-good-copy">
      <router-link
        :to="`/products/${product.id}?from=store`"
        class="store-good-name"
        >{{ product.name }}</router-link
      >
      <p>{{ product.description || product.category }}</p>
      <div class="store-good-price">
        ¥{{ Number(product.price).toFixed(2)
        }}<del v-if="Number(product.original_price) > Number(product.price)"
          >¥{{ Number(product.original_price).toFixed(2) }}</del
        >
      </div>
      <div class="store-good-meta">
        <span>{{
          Number(product.stock) > 0
            ? `已售 ${product.sold_quantity || 0} 件`
            : "暂时缺货"
        }}</span
        ><button
          type="button"
          :disabled="unavailable || busy || Number(product.stock) <= 0"
          aria-label="加入购物车"
          @click="$emit('add', product)"
        >
          <StoreIcon name="cart" />
        </button>
      </div>
    </div>
    <slot name="footer"/>
  </article>
</template>
