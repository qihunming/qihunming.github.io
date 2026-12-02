---
title: Vue 3 使用教程：路由、Vuex、Element Plus 与 axios
date: 2026-12-03 17:00:00
updated: 2026-12-03 17:00:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - Vue
  - Element Plus
toc: true
---

前端这套组合的分工很清楚：Router 管页面跳转，Vuex 管跨组件状态，Element Plus 管界面，axios 管请求。四件事各写各的，不要互相掺。

<!-- more -->

## 一、组件与事件

```vue
<script setup>
const props = defineProps({ user: Object })
const emit = defineEmits(['save'])
const onClick = () => emit('save', props.user.id)
</script>

<template>
  <el-button @click="onClick">保存</el-button>
</template>
```

`props` 只读，要改数据发事件回父组件，不要直接改。

## 二、路由

```js
const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes: [
    { path: '/', component: Home },
    { path: '/login', component: Login }
  ]
})
```

路由守卫做登录拦截：

```js
router.beforeEach((to) => {
  if (to.path !== '/login' && !store.state.token) return '/login'
})
```

## 三、Vuex

```js
export default createStore({
  state: { token: localStorage.getItem('token') || '' },
  mutations: {
    setToken(state, token) {
      state.token = token
      localStorage.setItem('token', token)
    }
  }
})
```

同步改状态用 `mutations`，异步请求放 `actions`，组件里用 `commit` 或 `dispatch`。

## 四、Element Plus 常用组件

```vue
<el-form :model="form" label-width="80px">
  <el-form-item label="用户名">
    <el-input v-model="form.userName" />
  </el-form-item>
  <el-button type="primary" @click="submit">登录</el-button>
</el-form>

<el-table :data="rows">
  <el-table-column prop="userName" label="用户名" />
  <el-table-column prop="status" label="状态" />
</el-table>
```

表单校验用 `rules`，别在提交时手写一堆 if。

## 五、axios 封装

```js
const http = axios.create({ baseURL: '/admin', timeout: 10000 })

http.interceptors.request.use((cfg) => {
  const token = store.state.token
  if (token) cfg.headers.Authorization = token
  return cfg
})

http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) store.commit('setToken', '')
    return Promise.reject(err)
  }
)
```

`baseURL` 写 `/admin`，开发时由代理转发，生产时与 Tomcat 上下文一致。

## 六、打包与部署

```bash
npm run build
```

`dist` 拷到 `webapps\admin\`。history 模式刷新 404 时，要在服务端把未知路径回退到 `index.html`。

## 七、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 请求 404 | baseURL 少了 `/admin` | 统一前缀 |
| 401 后不跳登录 | 拦截器没处理 | 清 token 并跳转 |
| 表格不刷新 | 直接改了数组引用 | 用新数组赋值 |
| 白屏 | publicPath 错 | 改成 `/admin/` |

## 八、小结

前后端都能跑了，回到 [全栈开发教程](/2026/12/03/fullstack-dev-guide/) 串一遍登录流程。
