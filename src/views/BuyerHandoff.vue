<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { apiUrl } from "@/utils/apiBase";
import { useUser } from "@/utils/user";
const message = ref("正在验证管理员授权…"),
  router = useRouter(),
  { saveLoginData } = useUser();
onMounted(async () => {
  const ticket = new URLSearchParams(window.location.hash.slice(1)).get(
    "ticket",
  );
  history.replaceState(
    history.state,
    "",
    window.location.pathname + window.location.search,
  );
  if (!ticket) {
    message.value = "缺少授权，请从后台账号管理重新打开";
    return;
  }
  try {
    const response = await fetch(apiUrl("/api/store/handoff/exchange"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok || result.code !== 200)
      throw new Error(result.message || "授权已失效，请重新打开");
    saveLoginData(result.data);
    await router.replace("/shop");
  } catch (e) {
    message.value = e.message;
  }
});
</script>
<template>
  <main class="store-not-found">
    <h1>优选商城</h1>
    <p>{{ message }}</p>
    <router-link to="/login">买家登录</router-link>
  </main>
</template>
