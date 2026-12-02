---
title: Vue 3 安装教程：Node 22 + vue-cli 5 + Element Plus
date: 2026-12-03 12:30:00
updated: 2026-12-03 12:30:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - Vue
  - Element Plus
  - npm
toc: true
---

前端这套是 Vue 3 + Router 4 + Vuex 4 + Element Plus + axios，构建用 vue-cli 5。最容易错的是把 vue-cli 4 装在 Node 22 上，第一次 build 就给你一个 OpenSSL 报错。

<!-- more -->

## 一、版本组合

| 组件 | 版本 | 说明 |
| --- | --- | --- |
| Vue | 3.2+ | 组合式 API |
| Vue Router | 4.x | `createRouter` |
| Vuex | 4.x | `createStore` |
| Element Plus | 2.x | 只配 Vue 3 |
| axios | 1.x | 请求库 |
| vue-cli | 5.0.x | webpack 5 |

## 二、Node 与脚手架

```bash
nvm install 22
nvm use 22
npm config set registry https://registry.npmmirror.com
npm install -g @vue/cli@5
vue --version
```

必须是 5.0.x。4.x 的 webpack 4 在 Node 17+ 会报 `ERR_OSSL_EVP_UNSUPPORTED`。

## 三、创建工程

```bash
vue create admin-web
```

手动选择：Vue 3、Router（history 模式）、Vuex、Babel，ESLint 按团队习惯。然后把依赖装上：

```bash
cd admin-web
npm install element-plus axios
```

`main.js` 注册：

```js
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
createApp(App).use(ElementPlus).use(router).use(store).mount('#app')
```

## 四、代理与打包路径

`vue.config.js`：

```js
module.exports = {
  publicPath: process.env.NODE_ENV === 'production' ? '/admin/' : '/',
  outputDir: 'dist',
  devServer: {
    port: 8081,
    proxy: {
      '/admin': { target: 'http://localhost:8080', changeOrigin: true }
    }
  }
}
```

`publicPath` 必须和 Tomcat 上下文一致，否则打完包整页白屏、资源全 404。

## 五、跑起来

```bash
npm run serve     # 开发，8081
npm run build     # 产物在 dist
```

`dist` 整体拷贝到 `webapps\admin\`，或者由 Nginx 托管。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| build 报 OpenSSL | vue-cli 4 | 升到 5 |
| 白屏 | publicPath 不是 `/admin/` | 改配置重打包 |
| 刷新路由 404 | history 模式无回退 | 服务端回退 index.html |
| Element Plus 无样式 | 没引 css | 引入 `dist/index.css` |

## 七、下一步

组件和接口怎么写，看 [Vue 3 使用教程](/2026/12/03/vue3-usage/)；后端部署见 [Tomcat 9](/2026/12/03/tomcat9-install/)。
