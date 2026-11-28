import {createApp} from 'vue'
import App from './App.vue'
import StoreImage from '@/components/StoreImage.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import '@/assets/css/theme.css'
import '@/assets/css/global.css'
import '@/styles/store.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as icons from '@element-plus/icons-vue'
const app=createApp(App);app.use(router);app.use(ElementPlus,{locale:zhCn})
for(const [name,component] of Object.entries(icons))app.component(name,component)
app.component('StoreImage',StoreImage)
app.mount('#app')

import '@/styles/pc-store.css'

import '@/styles/support-pc.css'
