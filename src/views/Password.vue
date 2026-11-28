<template>
  <div class="page-container account-form-page">
    <AccountFormPanel title="修改登录密码" description="验证原密码后设置新密码。修改成功后将退出当前账号，请使用新密码重新登录。">
      <el-alert
        v-if="isPlatformAdmin"
        title="管理员个人资料与密码修改功能已下架。"
        type="warning"
        :closable="false"
        show-icon
      />
      <el-form v-else class="account-form-fields" ref="formRef" :rules="rules" :model="form" label-width="88px">
        <p class="account-password-rules">新密码长度为 6–64 位，两次输入的新密码须一致。</p>
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            type="password"
            
            v-model="form.oldPassword" autocomplete="current-password" name="oldPassword"
            placeholder="请输入原密码"
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            type="password"
            
            v-model="form.newPassword" autocomplete="new-password" name="newPassword"
            placeholder="请输入新密码"
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            type="password"
            
            v-model="form.confirmPassword" autocomplete="new-password" name="confirmPassword"
            placeholder="请确认新密码"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">保存修改</el-button>
        </el-form-item>
      </el-form>
    </AccountFormPanel>
  </div>
</template>

<script setup>
import AccountFormPanel from '@/components/AccountFormPanel.vue';
import { usePassword } from '@/composables/customer/Password'

const {
sendUserLogout,
updatePassword,
useCustomerRouter,
router,
logout,
ElMessage,
ref,
reactive,
computed,
getUserInfo,
submitting,
formRef,
isPlatformAdmin,
isCustomerAccount,
form,
validatePass,
rules,
handleSubmit
} = usePassword()
</script>
