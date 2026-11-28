<script setup>
import { useRouter } from "vue-router";
import { useUser } from "@/utils/user";
import { logout } from "@/utils/auth";
import StoreIcon from "./StoreIcon.vue";
const router = useRouter(),
  { userInfo } = useUser();
function exit() {
  logout();
  router.replace("/login");
}
</script>
<template>
  <el-dropdown
    v-if="userInfo"
    trigger="click"
    popper-class="store-user-dropdown"
    ><button class="store-user" type="button">
      <StoreImage
        v-if="userInfo.avatar"
        :src="userInfo.avatar"
        class="store-user-avatar"
      /><StoreIcon v-else name="user" /><span>{{
        userInfo.name || userInfo.username
      }}</span
      ><StoreIcon name="chevron-down" class="store-user-caret" /></button
    ><template #dropdown
      ><el-dropdown-menu
        ><el-dropdown-item @click="router.push('/account')"
          >个人中心</el-dropdown-item
        ><el-dropdown-item @click="router.push('/profile')"
          >个人资料</el-dropdown-item
        ><el-dropdown-item @click="router.push('/password')"
          >账号安全</el-dropdown-item
        ><el-dropdown-item divided @click="exit">切换买家账号</el-dropdown-item
        ><el-dropdown-item @click="exit"
          >退出登录</el-dropdown-item
        ></el-dropdown-menu
      ></template
    ></el-dropdown
  ><router-link v-else class="store-user" to="/login"
    ><StoreIcon name="user" />登录 / 注册</router-link
  >
</template>
