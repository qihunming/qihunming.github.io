---
title: Java 9 + Spring MVC 全栈开发教程：从装环境到跑通登录
date: 2026-12-03 18:00:00
updated: 2026-12-03 18:00:00
categories:
  - 框架实战
tags:
  - 全栈手册
  - JavaWeb
  - SSM
  - Vue
toc: true
---

前面十八篇分别讲一个工具，这篇把它们装进同一个工程：后端 Spring MVC + MyBatis + MySQL + Redis，前端 Vue 3 + Element Plus，容器 Tomcat 9，上下文 `/admin`。目标很具体——本地跑通一次登录。

<!-- more -->

## 一、技术栈边界

| 项 | 标准 | 不能碰的东西 |
| --- | --- | --- |
| JDK | Java 9 | `var`、文本块、`record` |
| Web | Spring MVC 5.2.18 | Spring Boot、Spring 6 |
| ORM | MyBatis 3 | MyBatis-Spring 3.x |
| 数据库 | MySQL 8，库 `records` | 非 utf8mb4 的库 |
| 会话 | Redis | 无密码、可被淘汰的实例 |
| 容器 | Tomcat 9，8080，`/admin` | Tomcat 10+（jakarta） |
| 前端 | Vue 3 + Router 4 + Vuex 4 + Element Plus | Vue 2 组件库 |
| 构建 | Maven 3.9 + npm | vue-cli 4 |
| 日志 | SLF4J 1.7 + Logback 1.2 | 混用 log4j |

这套组合的关键词是“配套”，不是“最新”。任何一项单独升级，都可能让另外三项编不过。

## 二、环境清单

按顺序装，每篇都有验证命令：

| 顺序 | 内容 | 文章 |
| --- | --- | --- |
| 1 | JDK 9 | [JDK 9 安装](/2026/12/03/jdk9-install/) |
| 2 | Maven 与 npm | [构建工具安装](/2026/12/03/maven-npm-install/) |
| 3 | Spring MVC 依赖 | [Spring MVC 安装](/2026/12/03/springmvc-install/) |
| 4 | MyBatis | [MyBatis 安装](/2026/12/03/mybatis-install/) |
| 5 | MySQL 8 | [MySQL 安装](/2026/12/03/mysql8-install/) |
| 6 | Redis | [Redis 安装](/2026/12/03/redis-install/) |
| 7 | Tomcat 9 | [Tomcat 安装](/2026/12/03/tomcat9-install/) |
| 8 | Vue 3 | [Vue 安装](/2026/12/03/vue3-install/) |
| 9 | 日志 | [Logback 安装](/2026/12/03/logback-install/) |

用法篇在同一组标签下：`/tags/全栈手册/`。

## 三、工程结构

```
admin/                         后端
├─ pom.xml                     war 打包，finalName=admin
├─ src/main/java/com/example/admin/
│  ├─ controller/             接口层
│  ├─ service/                业务层
│  ├─ mapper/                 MyBatis 接口
│  ├─ entity/                 实体
│  └─ interceptor/            登录拦截
├─ src/main/resources/
│  ├─ spring-mvc.xml
│  ├─ spring-mybatis.xml
│  ├─ mybatis-config.xml
│  ├─ logback.xml
│  └─ mapper/*.xml
└─ src/main/webapp/WEB-INF/web.xml

admin-web/                     前端
├─ src/views/                  页面
├─ src/router/index.js
├─ src/store/index.js
├─ src/api/http.js             axios 封装
└─ vue.config.js
```

后端分层只做一件事：Controller 不写 SQL，Service 管事务，Mapper 只碰数据。

## 四、登录链路串一遍

| 步骤 | 位置 | 做什么 |
| --- | --- | --- |
| 1 | 前端登录页 | 提交用户名密码到 `/admin/api/login` |
| 2 | LoginController | 校验参数，调 Service |
| 3 | UserService | 查 `t_user`，比对密码哈希 |
| 4 | Redis | 生成 token，写 `login:token:*` 与 `login:user:*` |
| 5 | 响应 | 返回 token，前端存 Vuex 与 localStorage |
| 6 | 后续请求 | axios 拦截器带 `Authorization` |
| 7 | LoginInterceptor | 查 Redis，失效返回 401 |
| 8 | 退出 | 删两个键，前端清 token |

关键代码在 [Redis 使用教程](/2026/12/03/redis-usage/) 里，这里只强调两个容易漏的点：

- token 要同时写“token → 用户”和“用户 → token”，否则没法互踢；
- 拦截器要放行 `/login` 和静态资源，否则登录页自己也被拦。

## 五、构建与部署

后端：

```bash
mvn clean package
```

产物 `target/admin.war`，复制为 `webapps/admin.war`，启动 Tomcat，访问 `http://localhost:8080/admin/`。

前端：

```bash
npm run build
```

`dist` 拷到 `webapps/admin/`，与后端同上下文，避免跨域和路径错位。

顺序不能反：先确认后端 `/admin/api/login` 能返回 JSON，再部署前端，否则白屏时无法判断是页面错还是接口错。

## 六、建议的学习顺序

| 阶段 | 先读 | 再读 | 产出 |
| --- | --- | --- | --- |
| 装环境 | 安装九篇 | 自检脚本 | 五条命令全部通过 |
| 写后端 | Spring MVC 使用 | MyBatis 使用 | 一个能查库的接口 |
| 接会话 | Redis 使用 | Tomcat 使用 | 登录、退出、401 |
| 写前端 | Vue 3 使用 | 构建使用 | 登录页 + 列表页 |
| 收尾 | 日志使用 | 本篇 | 两个日志文件可查 |

## 七、整体排查表

| 现象 | 先查 | 再查 |
| --- | --- | --- |
| `/admin` 404 | war 名、Context | Tomcat 日志 |
| 接口 500 | 应用日志第一个 Caused by | 依赖是否进 lib |
| 登录总失败 | Redis ping、密码 | token 键是否存在 |
| 页面白屏 | publicPath | 浏览器资源 404 |
| 中文乱码 | 库字符集 | 连接串、Tomcat 编码 |
| 时间差 8 小时 | MySQL 时区 | JVM `user.timezone` |

## 八、结语

这套环境不追求先进，追求的是“换台机器能照着重装出来”。十八篇单点加这一篇串联，就是完整的开发手册；真出问题时，从第七节的表往下查，比凭记忆翻配置快得多。
