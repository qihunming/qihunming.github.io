---
title: Java Web 的 5 个常见误区，我每一个都踩过
date: 2026-12-04 13:00:00
categories: 技术笔记
tags:
  - Spring MVC
  - MyBatis
  - Tomcat
  - JDK9
toc: true
description: Spring MVC 不是 Spring Boot、MyBatis 一级缓存没你想的那么有用、驼峰映射对 resultMap 无效、context path 会坑前端、JDK9 不能写 var。五个误区逐条拆。
---

写了几年 Java Web，回头看我踩过的坑有一半不是“不会”，是“以为”。以为 Spring MVC 跟 Boot 一样、以为开了驼峰映射就万事大吉、以为 JDK 9 能用 var。

这五个误区，每个都配有“怎么验证”，照着跑一遍比看十篇博客管用。

<!-- more -->

## 误区一：Spring MVC 就是简化版 Spring Boot

**真相**：两者是不同代的东西。Spring Boot 是“自动配置 + 内嵌容器”，Spring MVC 是“你自己配 DispatcherServlet、视图解析器、扫描包”。

Spring MVC 项目里，`web.xml` 要自己写：

```xml
<servlet>
  <servlet-name>dispatcher</servlet-name>
  <servlet-class>org.springframework.web.servlet.DispatcherServlet</servlet-class>
  <init-param>
    <param-name>contextConfigLocation</param-name>
    <param-value>classpath:spring-mvc.xml</param-value>
  </init-param>
  <load-on-startup>1</load-on-startup>
</servlet>
<servlet-mapping>
  <servlet-name>dispatcher</servlet-name>
  <url-pattern>/</url-pattern>
</servlet-mapping>
```

**验证**：把 `spring-mvc.xml` 里的 `<mvc:annotation-driven/>` 注释掉，`@ResponseBody` 返回对象会变成 404 或乱码——因为消息转换器没注册。

## 误区二：MyBatis 一级缓存能帮我省查询

**真相**：一级缓存是 SqlSession 级别的，**默认开启，但只在同一个 SqlSession 内有效**。Spring 整合后每次 Mapper 调用拿到的 SqlSession 由 SqlSessionTemplate 管理，事务外基本一次一换，缓存命中率接近零。

更麻烦的是，如果在同一个 SqlSession 里先查后改，再查可能拿到旧值。

**验证**：写个循环调同一个 Mapper 方法十次，打开 MyBatis 日志看 `Cache Hit Ratio`，多数情况是 0.0。

**正确做法**：要缓存就上 Redis，键里带版本号；别指望一级缓存。

## 误区三：mapUnderscoreToCamelCase 开了，字段就都映射上了

**真相**：这个开关只对**自动映射**生效。你手写 `resultMap` 时，列名和属性名要自己对应，开关管不到。

还有个细节：它只处理下划线转驼峰，`user_name` → `userName`；如果你的列叫 `u_name`、属性叫 `userName`，照样对不上。

**验证**：写一个 `resultMap` 只映射两个字段，其余字段返回 null；再把这个 resultMap 删掉，靠自动映射，字段就出来了。

## 误区四：Tomcat 的 context path 只影响后端

**真相**：它同时影响三样东西——前端请求前缀、Cookie 的 Path、静态资源路径。

应用挂在 `/admin` 下，前端 axios 的 `baseURL` 必须是 `/admin`，否则请求打到根路径，Tomcat 给你 404；Cookie 的 Path 写成 `/`，前台页面也会带上后台的 token；`<img src="/images/x.png">` 会去根路径找，而不是 `/admin/images`。

**验证**：部署到 `/admin`，把 baseURL 改成 `/`，看 Network 里请求是不是全部 404。

## 误区五：JDK 9 能用 var、文本块这些新语法

**真相**：`var` 是 Java 10，文本块（连续三个双引号那种写法）是 Java 15，`record` 是 16。Java 9 的新东西是模块化、`List.of()`、`Optional.ifPresentOrElse`、接口私有方法。

在 JDK 9 上写 `var list = new ArrayList<String>();` 编译直接报“找不到符号”。

**验证**：`javac -source 9` 编译一段带 var 的代码，看报错。项目里最好在 pom 里锁死：

```xml
<maven.compiler.source>9</maven.compiler.source>
<maven.compiler.target>9</maven.compiler.target>
```

## 附：还有两个“以为”

- **以为 `@Transactional` 加在 private 方法上有效**：Spring AOP 代理不到 private 方法，事务不生效。
- **以为 Redis 的 `setnx` 能直接当分布式锁**：忘了设过期时间，进程挂了锁永不过期。要原子化就用 `SET key value NX EX 30`。


| 误区 | 代价 | 一句话纠正 |
|---|---|---|
| MVC = Boot | 配置缺失，启动失败 | MVC 要自己配 DispatcherServlet |
| 一级缓存有用 | 误以为有缓存，实际全打库 | 跨请求缓存用 Redis |
| 驼峰映射万能 | resultMap 字段为 null | 手写映射要自己对齐 |
| context path 只管后端 | 前端 404、Cookie 串台 | 前缀、Cookie、静态资源都要跟着改 |
| JDK9 能用 var | 编译不过 | var 是 10，文本块是 15 |

这些误区的共同点是：**都能跑通一次，然后在某个特定场景下突然不灵。** 记结论不如记验证方法，下次怀疑的时候跑一遍，比搜半小时强。
