---
title: Redis 安装教程：Windows 服务、密码与登录态底座
date: 2026-12-03 11:30:00
updated: 2026-12-03 11:30:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - Redis
  - Windows
toc: true
---

这个项目里 Redis 不是“缓存可选件”，登录态就存在里面。Redis 一挂，谁都登不上，所以本地这一套必须装成服务，而不是每次开个黑窗口。

<!-- more -->

## 一、Windows 上怎么装

Redis 官方不发 Windows 版，三种做法：

| 方式 | 适合 | 说明 |
| --- | --- | --- |
| tporadowski 5.0.14.1 | 本地开发 | 免安装，可注册服务 |
| Memurai Developer | 需要 7.x 命令 | 免费仅开发用 |
| Docker / WSL2 | 已有容器环境 | 版本可控 |

推荐第一种，下载：https://github.com/tporadowski/redis/releases

## 二、配置

解压到 `D:\dev\redis`，改 `redis.windows.conf`：

```ini
bind 127.0.0.1
port 6379
requirepass 你的密码
appendonly yes
maxmemory 512mb
maxmemory-policy noeviction
```

登录态不能被淘汰，所以不要用 `allkeys-lru`。会话键建议单独放 db 0，业务缓存放 db 1。

## 三、注册成服务

```bash
redis-server --service-install redis.windows.conf --loglevel verbose
redis-server --service-start
redis-cli -a 你的密码 ping
```

返回 `PONG` 就成功。返回 `NOAUTH` 是没带密码，连接被拒是服务没起来。

## 四、登录态怎么放

| 键 | 值 | TTL |
| --- | --- | --- |
| `login:token:{token}` | 用户 ID、权限快照 | 30 分钟 |
| `login:user:{userId}` | 当前有效 token | 30 分钟 |

第二个键用于单点互踢：同一账号在新设备登录时，旧 token 直接失效。

## 五、不可用时的表现

项目规定 Redis 不可用就无法登录，所以启动时要主动 ping 一次，失败就打明确日志并拒绝提供服务，不要等用户点登录才报 500。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 登录必失败 | 服务未启动 | `redis-cli ping` |
| NOAUTH | 客户端没配密码 | 补 password |
| 用户莫名掉线 | 淘汰策略清了会话 | 改 `noeviction` |
| 连不上 | bind 只允许本机 | 本地开发正常，远程要改 bind |

## 七、下一步

数据层齐了，看 [Redis 使用教程](/2026/12/03/redis-usage/) 写登录逻辑，或者直接 [Tomcat 9](/2026/12/03/tomcat9-install/) 部署。
