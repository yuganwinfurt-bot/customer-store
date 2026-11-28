<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { User, Lock } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { loginApi, registerApi } from "@/api/auth";
import { useUser } from "@/utils/user";
import { safeLoginNext } from "@/utils/authNavigation";
import { showRequestError } from "@/utils/requestFeedback";
import LoginDemoAccounts from "./LoginDemoAccounts.vue";
import StoreIcon from "@/components/StoreIcon.vue";
const route = useRoute(),
  router = useRouter(),
  { saveLoginData } = useUser(),
  formRef = ref(),
  busy = ref(false),
  form = reactive({ username: "", password: "", confirmPassword: "" });
const registering = computed(() => route.path === "/register");
const rules = computed(() => ({
  username: [{ required: true, message: "请输入买家账号", trigger: "blur" }],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    ...(registering.value
      ? [{ min: 6, max: 64, message: "密码长度为6到64位", trigger: "blur" }]
      : []),
  ],
  confirmPassword: registering.value
    ? [
        {
          validator: (_r, v, cb) =>
            v === form.password && v
              ? cb()
              : cb(new Error("两次密码输入不一致")),
          trigger: "blur",
        },
      ]
    : [],
}));
function fill(a) {
  form.username = a.username;
  form.password = a.password;
  formRef.value?.clearValidate();
}
async function submit() {
  if (busy.value || !(await formRef.value.validate().catch(() => false)))
    return;
  busy.value = true;
  try {
    if (registering.value) {
      await registerApi({ ...form }, { silentError: true });
      form.password = "";
      form.confirmPassword = "";
      await router.replace({ path: "/login", query: route.query });
      ElMessage.success("注册成功，请登录");
      return;
    }
    const r = await loginApi(
      { username: form.username, password: form.password, login_type: "user" },
      { silentError: true },
    );
    if (r.data?.user?.role !== "customer")
      throw new Error("请使用买家账号登录");
    saveLoginData(r.data);
    const next = safeLoginNext(
      route.query.next || route.query.redirect,
      "buyer",
      router,
    );
    await router.replace(next || "/shop");
    ElMessage.success("登录成功");
  } catch (e) {
    showRequestError(e, "登录失败");
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <div class="store-login">
    
    <main class="store-login-main store-width">
      <section class="store-login-intro">
        <p>品质好物 · 轻松选购</p>
        <h1>把喜欢的好物<br />带回家</h1>
        <p>商品、订单与售后，一个买家账号轻松管理。</p>
        <div>
          <StoreIcon name="shield" />品质商品<StoreIcon
            name="headset"
          />智能客服
        </div>
      </section>
      <section class="store-login-card">
        <h2>{{ registering ? "注册买家账号" : "买家登录" }}</h2>
        <p>欢迎来到优选商城</p>
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent="submit"
          ><el-form-item label="买家账号" prop="username"
            ><el-input
              v-model="form.username"
              name="username"
              autocomplete="username"
              placeholder="请输入买家账号"
              :prefix-icon="User" /></el-form-item
          ><el-form-item label="密码" prop="password"
            ><el-input
              v-model="form.password"
              type="password"
              name="password"
              :autocomplete="registering ? 'new-password' : 'current-password'"
              placeholder="请输入密码"
              :prefix-icon="Lock" /></el-form-item
          ><el-form-item
            v-if="registering"
            label="确认密码"
            prop="confirmPassword"
            ><el-input
              v-model="form.confirmPassword"
              type="password"
              name="confirm-password"
              autocomplete="new-password"
              placeholder="再次输入密码"
              :prefix-icon="Lock" /></el-form-item
          ><el-button
            class="store-login-submit"
            native-type="submit"
            type="primary"
            :loading="busy"
            >{{ registering ? "注册账号" : "登录商城" }}</el-button
          ></el-form
        >
        <p class="store-auth-toggle">
          {{ registering ? "已有买家账号？" : "还没有买家账号？"
          }}<router-link
            :to="{
              path: registering ? '/login' : '/register',
              query: route.query,
            }"
            >{{ registering ? "立即登录" : "立即注册" }}</router-link
          >
        </p>
        <LoginDemoAccounts v-if="!registering" mode="user" @select="fill" />
      </section>
    </main>
    
  </div>
</template>
