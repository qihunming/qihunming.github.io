---
title: 写给一年前的自己：Spring MVC + Redis 的登录态该怎么设计
date: 2026-12-04 11:40:00
categories: 技术笔记
tags:
  - Spring MVC
  - Redis
  - 登录态
  - 拦截器
toc: true
description: 不用 Spring Security、不用 JWT，用拦截器 + Redis 做后台登录态。把 key 设计、续期、退出、序列化和五个坑一次写清楚。
---

如果我能给一年前的自己发一条消息，内容大概是：**别用 HttpSession，也别急着上 JWT，先把 Redis + 拦截器这套跑通。**

这套东西我现在用在多门店收银系统的后台（Tomcat 9、上下文 `/admin`、Vue 3 前端），跑了半年没出过登录相关的故障。下面按“为什么、怎么设计、代码、坑”写。

<!-- more -->

## 一、一年前的我会问的三个问题


| 问题 | 当时的想法 | 现在的答案 |
|---|---|---|
| 为什么不用 HttpSession | Tomcat 自带，多省事 | 多实例/重启就丢，扩容要复制会话 |
| 为什么不用 JWT | 无状态，听着高级 | 撤销麻烦、续期麻烦，后台系统不需要 |
| Redis 挂了怎么办 | 降级放行 | 宁可拒登，也不能让无凭证请求进后台 |

## 二、三种方案对比


| 维度 | HttpSession | Token + Redis | JWT |
|---|---|---|---|
| 存储 | Tomcat 内存 | Redis | 客户端 |
| 重启影响 | 全部掉线 | 无 | 无 |
| 主动踢人 | 麻烦 | 删 key 即可 | 要黑名单 |
| 续期 | 容器配置 | 每次访问续 TTL | 要 refresh token |
| 适合 | 单机小后台 | 本系统 | 开放 API |

## 三、key 怎么设计

登录成功后生成一个 UUID 作为 token，写进 Redis Hash：

```text
login:token:8f3c...  →  { userId: 12, storeId: 3, role: CASHIER, loginAt: ... }
TTL: 1800s
```

四个决定：

- **用 Hash 不用 String**：后面要加字段（门店、角色、设备）不用改结构；
- **TTL 30 分钟**：收银员中午离岗不退出，下午还在，这个时长刚好；
- **滑动续期**：每次请求检查剩余 TTL，小于 20 分钟才续到 30 分钟，避免每个请求都写 Redis；
- **一个用户多 token**：PC 和备用机同时登录互不影响，退出只删当前 token。

## 四、代码骨架

拦截器只做三件事：取 token、查 Redis、放上下文。

```java
public class LoginInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse resp, Object handler) throws Exception {
        String token = CookieUtils.get(req, "ADMIN_TOKEN");
        if (token == null) {
            resp.setStatus(401);
            return false;
        }
        Map<Object, Object> user = redis.opsForHash().entries("login:token:" + token);
        if (user.isEmpty()) {
            resp.setStatus(401);
            return false;
        }
        Long ttl = redis.getExpire("login:token:" + token, TimeUnit.SECONDS);
        if (ttl != null && ttl < 1200) {
            redis.expire("login:token:" + token, 1800, TimeUnit.SECONDS);
        }
        AuthContext.set(new LoginUser(user));
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest req, HttpServletResponse resp, Object handler, Exception ex) {
        AuthContext.clear();
    }
}
```

`AuthContext` 就是个 ThreadLocal，Controller 里直接取当前用户和门店，不用每个方法都传参。**一定要在 afterCompletion 里 clear**，Tomcat 线程是复用的，不清会把上一个请求的用户带给下一个。

登录接口反过来：

```java
String token = UUID.randomUUID().toString().replace("-", "");
Map<String, Object> data = new HashMap<>();
data.put("userId", user.getId());
data.put("storeId", user.getStoreId());
data.put("role", user.getRole());
redis.opsForHash().putAll("login:token:" + token, data);
redis.expire("login:token:" + token, 1800, TimeUnit.SECONDS);
CookieUtils.set(resp, "ADMIN_TOKEN", token, 1800, true);
```

Cookie 三个属性别省：`HttpOnly`（JS 读不到）、`Path=/admin`（不带到前台）、`SameSite=Lax`（防 CSRF 的基础）。

## 五、五个坑

1. **Redis 挂了不能放行**。一开始我做了“Redis 异常就跳过校验”，结果 Redis 重启那两分钟，后台等于裸奔。改成直接 503，让运维去修。
2. **序列化器选错会读出乱码**。默认 JDK 序列化在 Redis 里是一串二进制，用 `redis-cli` 看不懂。换 `GenericJackson2JsonRedisSerializer`，并且注册 `JavaTimeModule`，否则 `LocalDateTime` 直接抛异常。
3. **Cookie 的 Path 写错**。上下文是 `/admin`，Cookie Path 写成 `/`，前台页面也会带着后台 token，既不安全也浪费。
4. **前端要带 credentials**。Vue 用 axios，必须 `withCredentials: true`，否则跨端口调试时 Cookie 不回传。
5. **退出只清前端是无效的**。必须 `redis.delete(key)`，否则旧 token 还能用到过期。

## 六、如果重来一次

我会把“续期”做成配置项：收银端 30 分钟，管理端 2 小时，财务端 15 分钟。现在写死 1800，改的时候要动代码，不太优雅。

至于 Spring Security，等系统要接 LDAP、要做方法级权限时再上。现在这套“拦截器 + Redis”，代码不到 200 行，出问题一眼能看完。
