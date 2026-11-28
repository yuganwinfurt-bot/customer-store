<template><section class="customer-favorites" v-loading="loading"><section v-if="items.length" class="store-goods-grid"><StoreProductCard v-for="item in items" :key="item.product.id" :product="item.product" :busy="busyId===item.product.id" :unavailable="!isAvailable(item.product)" @add="addToCart"><template #footer><footer class="store-favorite-actions"><span v-if="item.product.stock<=0||item.restock_waiting">已订阅到货提醒</span><span v-else-if="!isAvailable(item.product)">暂不可购买</span><button type="button" :disabled="busyId===item.product.id" @click="removeFavorite(item.product)">取消收藏</button></footer></template></StoreProductCard></section><StoreEmpty v-else-if="!loading" title="还没有收藏商品" description="把喜欢的商品收藏起来，之后方便查看。"><router-link class="store-outline-button" to="/categories">去发现商品</router-link></StoreEmpty></section></template>
<script setup>
import StoreProductCard from '@/components/StoreProductCard.vue'
import StoreEmpty from '@/components/StoreEmpty.vue'
import { useCustomerFavorites } from '@/composables/customer/CustomerFavorites'

const {
useCustomerRouter,
onMounted,
ref,
ElMessage,
Delete,
Picture,
ShoppingCart,
addCartItem,
deleteFavorite,
getFavorites,
router,
items,
loading,
busyId,
isAvailable,
load,
openProduct,
addToCart,
removeFavorite
} = useCustomerFavorites()
</script>