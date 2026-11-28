<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { resolvePrimaryNavigation } from '@/config/storeNavigation.config';
import StoreIcon from './StoreIcon.vue';
const props = defineProps({ categories: { type: Array, default: () => [] } });
const route = useRoute();
const entries = computed(() => resolvePrimaryNavigation(props.categories));
const categoryLink = category => ({ path: '/categories', query: { category } });
</script>
<template>
  <nav class="store-nav store-width" aria-label="商品导航">
    <router-link class="store-all-categories" to="/categories"><StoreIcon name="menu" />全部商品分类</router-link>
    <div class="store-primary-window">
      <div class="store-primary-links" :style="{ '--navigation-count': entries.length + 2 }">
        <router-link class="store-nav-entry" to="/shop" :class="{ active: route.path === '/shop' }">首页</router-link>
        <el-dropdown v-for="entry in entries" :key="entry.id" class="store-nav-entry" trigger="hover" placement="bottom" :show-timeout="100" :hide-timeout="150">
          <router-link :to="categoryLink(entry.categories[0])" :class="{ active: entry.categories.includes(route.query.category) }">{{ entry.label }}</router-link>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="category in entry.categories" :key="category">
                <router-link :to="categoryLink(category)">{{ category }}</router-link>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <router-link class="store-nav-entry" to="/offers" :class="{ active: route.path === '/offers' }">优惠团购</router-link>
      </div>
    </div>
  </nav>
</template>
