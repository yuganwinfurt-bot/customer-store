# 优选商城 customer-store

独立的 Vue 3 / Vite 消费者商城。PC 使用青绿色设计，小程序页面保留原有移动端交互；双端复用买家认证、购物、订单、消息和售后逻辑。商城没有第二套后端或数据库，交易 API 由[电商分析平台](https://github.com/yuganwinfurt-bot/ecommerce-analysis-platform)提供。

## 功能

- 商品分类、搜索、排序、真实图片与失败重试、多规格选择、收藏和购物车。
- 地址、订单、模拟支付、物流、收货、评价、优惠券及双人/多人拼团。
- 退款、退货、换货和进度；商城通知与真实客服会话分开。
- 当前页 AI 客服弹窗，复用消息中心会话；人工接入、关闭、历史查看与上下文恢复。
- PC/小程序自动识别、手动切换、同标签页身份与业务状态共享。
- 并发过期请求统一处理、安全 next、账号切换取消旧请求、浏览器返回与滚动恢复。

支付、退款使用演示流程。演示账号来自后端明确授权的公开凭据，最多三个；当前验收环境只有一个，不反查普通用户密码。

## 启动

Node 版本遵循 package.json engines；已验证本地端口 **36173**。先启动电商 API **8001**，需要客服功能时再启动客服 API **8002** 和 Agent **8020**。

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 36173 --strictPort
```

仅首次创建配置时参考 `.env.example`，已有文件不覆盖。

| 配置 | 用途 |
|---|---|
| STORE_API_TARGET | Vite 的 API/uploads 代理目标；本地默认 8001 |
| STORE_BASE_PATH | 页面构建前缀 |
| VITE_API_BASE_URL | 浏览器同源 API 前缀 |
| VITE_CUSTOMER_SERVICE_URL / VITE_AGENT_URL | 客服、模型控制台入口 |

生产配置必须与 Nginx 的真实路由匹配。浏览器变量不得包含 API Key、数据库密码或共享桥接令牌。

例如页面前缀为 `/store/`、API 前缀为 `/ecommerce/` 时，请求分别是 `/store/assets/...` 和 `/ecommerce/api/...`；既有上传图片入口仍为 `/uploads/...`，不会随 API 前缀变成 `/ecommerce/uploads/...`。旧商品记录中的本机图片地址仅在浏览器响应中转换，不改数据库。

## 公共组件

```text
src/layouts/      StoreLayout、AccountLayout
src/components/  Header、Footer、商品卡片、图片、客服弹窗/会话
src/config/      个人中心导航、可配置一级分类
src/composables/ 商品、买家业务与唯一客服会话状态
src/utils/       认证、图片路径、安全导航、聊天和页面滚动
src/styles/      PC 设计变量及客服样式
public/          已包含的公共密码输入资源
```

新增 PC 页面复用公共布局、标题和主题变量；个人中心功能在 accountNavigation 配置中维护。不能再次复制一套 Header 或聊天系统。`support-pc.css` 和 `pc-store.css` 限定 PC 范围，不覆盖小程序主题。

管理员直接进入指定买家的操作通过电商 API 的一次性短时票据兑换，不把长期 JWT 放进 URL；买家与后台管理员认证保持隔离。票据存储当前为单 worker 内存，部署多实例前需要统一短时票据存储。

## 检查

```powershell
npm test
npm run build
```

真实验收还需要启动服务、独立测试数据库和 Playwright。已覆盖 1920×1080、1366×768 的 PC 页面、390×844 的移动端页面，以及实际登录切换和并发 401。聊天内容使用独立滚动区，结束会话后的操作按钮也使用商城主题。

![真实个人中心，隔离测试数据](https://raw.githubusercontent.com/yuganwinfurt-bot/one-project/main/assets/store-account.png)

独立克隆不导入兄弟项目的 Vue/JS 文件；公共密码资源已随仓库包含。页脚保持 **© 优选商城**。业务协作与其他仓库见[集合索引](https://github.com/yuganwinfurt-bot/one-project)。
