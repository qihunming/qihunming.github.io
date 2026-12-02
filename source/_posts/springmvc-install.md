---
title: Spring MVC 5.2.18 安装教程：不用 Spring Boot 的搭法
date: 2026-12-03 10:00:00
updated: 2026-12-03 10:00:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - Spring
  - JavaWeb
toc: true
---

Spring MVC 不是“装”出来的，而是拉依赖、写 `web.xml`、丢进 Tomcat 跑起来。真正容易错的是版本组合：5.2.18 属于 `javax` 时代，一旦手滑引了 Spring 6，整包 import 全废。

<!-- more -->

## 一、依赖组合

| 依赖 | 坐标 | 版本 | scope |
| --- | --- | --- | --- |
| spring-webmvc | `org.springframework:spring-webmvc` | 5.2.18.RELEASE | compile |
| servlet-api | `javax.servlet:javax.servlet-api` | 4.0.1 | **provided** |
| jsp-api | `javax.servlet.jsp:javax.servlet.jsp-api` | 2.3.3 | provided |
| jackson | `com.fasterxml.jackson.core:jackson-databind` | 2.13.x | compile |
| jstl | `javax.servlet:jstl` | 1.2 | compile |

`provided` 不能漏：Tomcat 9 自带 Servlet 4.0，重复打进 war 会在启动时冲突。

## 二、pom 片段

```xml
<dependency>
  <groupId>org.springframework</groupId>
  <artifactId>spring-webmvc</artifactId>
  <version>5.2.18.RELEASE</version>
</dependency>
<dependency>
  <groupId>javax.servlet</groupId>
  <artifactId>javax.servlet-api</artifactId>
  <version>4.0.1</version>
  <scope>provided</scope>
</dependency>
```

## 三、工程骨架

```
admin/
├─ pom.xml
└─ src/main/
   ├─ java/com/example/admin/
   │  ├─ controller/
   │  ├─ service/
   │  └─ mapper/
   ├─ resources/
   │  ├─ spring-mvc.xml
   │  ├─ spring-mybatis.xml
   │  └─ logback.xml
   └─ webapp/
      ├─ WEB-INF/web.xml
      └─ index.jsp
```

## 四、web.xml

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

`url-pattern` 写 `/` 而不是 `/*`，后者会把 JSP 也拦下来。

## 五、spring-mvc.xml

```xml
<context:component-scan base-package="com.example.admin"/>

<mvc:annotation-driven/>

<bean class="org.springframework.web.servlet.view.InternalResourceViewResolver">
  <property name="prefix" value="/WEB-INF/views/"/>
  <property name="suffix" value=".jsp"/>
</bean>

<mvc:resources mapping="/static/**" location="/static/"/>
```

## 六、部署验证

打 war 或让 IDEA 部署 `war exploded`，上下文填 `/admin`，访问：

```
http://localhost:8080/admin/
```

能进 Controller 打的页面就算通了。

## 七、常见坑

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `NoClassDefFoundError: javax/servlet` | 用了 `jakarta` 或漏 provided | 换回 javax 4.0.1 |
| 所有请求 404 | 映射写成 `/*` 或没扫描到包 | 改 `/`，检查 `component-scan` |
| 中文乱码 | 没配编码过滤器 | `CharacterEncodingFilter` 设 UTF-8 |
| JSP 不渲染 | 视图解析器路径错 | 核对 prefix 与文件位置 |

## 八、下一步

控制器有了，数据层接 [MyBatis 3](/2026/12/03/mybatis-install/)，容器细节见 [Tomcat 9](/2026/12/03/tomcat9-install/)。
