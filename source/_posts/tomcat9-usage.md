---
title: Tomcat 9 使用教程：部署、日志与热更新
date: 2026-12-03 16:30:00
updated: 2026-12-03 16:30:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - Tomcat
  - JavaWeb
toc: true
---

Tomcat 装好只是开始，日常用的是部署、看日志、调 JVM、改完代码怎么生效。这几件事理顺，联调效率会差一倍。

<!-- more -->

## 一、三种部署方式

| 方式 | 做法 | 适合 |
| --- | --- | --- |
| war 包 | `admin.war` 丢进 `webapps` | 提测、演示 |
| 解压目录 | 整个 `admin` 目录放进去 | 增量替换 |
| Context 配置 | `server.xml` 指 `docBase` | 工程目录直接跑 |

开发阶段用 IDEA 的 `war exploded` 最方便，改类或前端资源点 Update 就生效。

## 二、看日志

```bash
type D:\dev\tomcat9\logs\catalina.2026-12-03.log
```

启动失败先找第一处 `SEVERE`，再往下看 `Caused by`。常见三类：

| 关键字 | 含义 |
| --- | --- |
| `Address already in use` | 端口被占 |
| `ClassNotFoundException` | 依赖没进 `WEB-INF/lib` |
| `Error deploying` | war 结构不对 |

## 三、JVM 与线程

在 `bin\setenv.bat` 里配，升级不丢：

```bat
set "CATALINA_OPTS=-Xms512m -Xmx1024m -Dfile.encoding=UTF-8 -Duser.timezone=Asia/Shanghai"
```

连接数在 `server.xml` 的 Connector 上：`maxThreads="200"`、`acceptCount="100"`。本地开发默认值够用，不要盲目调大。

## 四、改完代码怎么生效

| 改动 | 生效方式 |
| --- | --- |
| JSP | 直接刷新 |
| class | 重启，或 IDEA Update classes |
| `web.xml`、Spring XML | 必须重启 |
| 前端 `dist` | 覆盖目录后刷新 |

`reloadable="true"` 能自动重载，但会拖慢启动、增加内存，只在排查时临时开。

## 五、多应用与上下文

一个 Tomcat 可以放多个应用，路径就是目录名。本项目固定 `/admin`，端口 8080，所以本地不要再放同名目录，否则互相覆盖。

## 六、安全

- 关掉 8005 端口的远程访问，或改 shutdown 端口；
- 不对外时删掉 `manager`、`host-manager` 两个目录；
- 生产不要用 `reloadable=true`；
- `tomcat-users.xml` 里的管理账号不要用弱密码。

## 七、常见问题

| 现象 | 处理 |
| --- | --- |
| 启动窗口一闪而过 | 命令行执行 `catalina.bat run` 看报错 |
| 访问 404 | 核对 context 与 war 名 |
| 内存溢出 | 调 `-Xmx`，查内存泄漏 |
| 中文乱码 | Connector 与 JVM 编码统一 UTF-8 |

## 八、小结

容器部分结束，前端用法看 [Vue 3 使用](/2026/12/03/vue3-usage/)。
