---
title: Redis 使用教程：Jedis、登录态与缓存策略
date: 2026-12-03 16:00:00
updated: 2026-12-03 16:00:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - Redis
  - Java
toc: true
---

这个项目里 Redis 承担两件事：登录态和少量热点缓存。登录态是硬依赖，Redis 不通就登不上，所以代码要 fail fast，而不是静默降级。

<!-- more -->

## 一、连上 Redis

```java
JedisPoolConfig cfg = new JedisPoolConfig();
cfg.setMaxTotal(64);
cfg.setMaxIdle(16);
JedisPool pool = new JedisPool(cfg, "127.0.0.1", 6379, 3000, "你的密码");
```

连接池必须复用，别在方法里 `new Jedis()`，高并发下会耗尽文件句柄。

## 二、常用命令

| 结构 | 命令 | 用途 |
| --- | --- | --- |
| String | `SET` / `GET` / `SETEX` | 会话、计数器 |
| Hash | `HSET` / `HGETALL` | 用户信息快照 |
| List | `LPUSH` / `LRANGE` | 简单队列 |
| Set | `SADD` / `SMEMBERS` | 去重、标签 |
| Key | `EXPIRE` / `TTL` / `DEL` | 过期与清理 |

## 三、登录态设计

```java
String token = UUID.randomUUID().toString().replace("-", "");
String key = "login:token:" + token;
jedis.setex(key, 1800, userId.toString());
jedis.setex("login:user:" + userId, 1800, token);
```

校验：

```java
String uid = jedis.get("login:token:" + token);
if (uid == null) {
    // 401，让前端重新登录
}
```

退出登录要删两个键，只删一个会出现“退了还能用”的假象。

## 四、单点互踢

同一账号在新设备登录时，先查 `login:user:{userId}` 拿到旧 token，删掉旧键再写新键。这样一台设备登录，另一台立刻失效。

## 五、缓存三件事

| 问题 | 表现 | 处理 |
| --- | --- | --- |
| 穿透 | 查不存在的数据，每次都打库 | 缓存空值并设短 TTL |
| 雪崩 | 大量键同时过期 | TTL 加随机偏移 |
| 一致性 | 库里改了，缓存还是旧值 | 更新库后删缓存，不双写 |

## 六、Redis 不通怎么办

项目规定无法登录，所以启动时 `ping` 一次，失败直接抛异常并打印“Redis 不可用，登录功能不可用”。运行中连接失败返回 503，不要退回数据库查会话，那等于把登录态设计废掉。

## 七、排查

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| NOAUTH | 没带密码 | 补 password |
| 登录后立刻失效 | TTL 太短 | 调大并同步前端 |
| 内存满 | 没设上限或策略错 | 设 maxmemory 与 noeviction |
| 键查不到 | 连错 db | 核对 database 0 |

## 八、小结

登录链路写通后，看 [全栈开发教程](/2026/12/03/fullstack-dev-guide/) 把前后端串起来。
