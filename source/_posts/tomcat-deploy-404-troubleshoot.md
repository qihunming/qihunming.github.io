---
title: 一次 Tomcat 部署 404 的完整排查记录：从现象到根因
date: 2026-12-04 12:20:00
categories: 技术笔记
tags:
  - Tomcat
  - Spring MVC
  - 排查
  - 部署
toc: true
description: 同一个 Tomcat，别的项目正常，新项目访问 /admin 就是 404。这篇把日志、六个假设、逐条排除和最终根因完整贴出来。
---

这是上个月真实发生的一次：新版本部署到测试机，浏览器打开 `/admin` 一直是 404，但同一个 Tomcat 上另一个老项目访问正常。

排查花了 50 分钟，根因很无聊：**IDEA 的 Artifact 没把依赖打进 `WEB-INF/lib`，Spring 的 Context 启动失败，Tomcat 就把这个应用标成了不可用，对外表现就是 404。**

把过程完整写下来，下次遇到同类问题能省半小时。

<!-- more -->

## 一、现象

- 地址：`http://192.168.1.20:8080/admin/`
- 返回：HTTP 404，页面是 Tomcat 默认的 404 页，不是应用自己的错误页
- 同一台机器上 `/shop` 正常
- 部署方式：IDEA Artifact（exploded）复制到 `webapps/admin`

## 二、先把日志抓全

浏览器 404 没有信息量，直接看容器日志。`logs/localhost.2026-11-18.log`：

```text
18-Nov-2026 10:12:41.522 SEVERE [main] org.apache.catalina.core.ContainerBase.addChildInternal
  ContainerBase.addChild: start:
  org.apache.catalina.LifecycleException: Failed to start component [StandardEngine[Catalina].StandardHost[localhost].StandardContext[/admin]]
        at org.apache.catalina.core.ContainerBase.addChildInternal(ContainerBase.java:743)
  Caused by: org.springframework.beans.factory.BeanCreationException:
  Error creating bean with name 'sqlSessionFactory' defined in URL [jar:file:/.../WEB-INF/lib/mybatis-spring-2.0.7.jar!/...]
  Caused by: java.lang.NoClassDefFoundError: org/mybatis/spring/SqlSessionFactoryBean
```

再看 `catalina.out`，最后一行是关键：

```text
18-Nov-2026 10:12:41.530 SEVERE [main] org.apache.catalina.startup.ContextConfig.
  Context [/admin] startup failed due to previous errors
```

到这一步其实已经能定性：**应用没启动起来**，不是路由问题，不是权限问题。404 只是 Tomcat 对“不可用 Context”的统一回复。

## 三、六个假设逐个排除


| 假设 | 验证方法 | 结果 |
|---|---|---|
| war 没解压/目录名不对 | 看 webapps/admin 下有没有 WEB-INF、index.jsp | 目录完整，排除 |
| context path 配错 | 查 server.xml 的 Context 与 context.xml | 没有自定义 Context，默认 /admin，排除 |
| web.xml 版本太低 | 查 servlet 版本与 metadata-complete | 3.1，正常，排除 |
| DispatcherServlet 映射错 | 查 spring-mvc.xml 的 url-pattern | 映射 /，正常，排除 |
| JDK 版本不匹配 | 查 JAVA_HOME 与编译版本 | 都是 9，排除 |
| 依赖缺失 | 列 WEB-INF/lib 内容 | **命中**：没有 mybatis 相关 jar |

## 四、根因

`WEB-INF/lib` 里只有 `spring-webmvc`、`spring-jdbc`，没有 `mybatis`、`mybatis-spring`、`mysql-connector`。

原因：IDEA 的 Artifact 配置里只加了模块的编译输出，没有把 Maven 依赖放进 `WEB-INF/lib`。本地跑 Tomcat 时用的是 IDEA 的 classpath，所以本地一切正常；一旦复制到独立 Tomcat，依赖就丢了。

这也解释了为什么日志里的异常看起来“莫名其妙”：类加载到 `SqlSessionFactoryBean` 时找不到类，Spring 创建 bean 失败，Context 启动中止。

## 五、修复

两条路，选一条即可：

**路线 A（推荐）：用 Maven 打包，不再手工复制**

```xml
<build>
  <finalName>admin</finalName>
  <plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-war-plugin</artifactId>
      <version>3.3.2</version>
    </plugin>
  </plugins>
</build>
```

`mvn clean package` 产出的 war 里自带 `WEB-INF/lib`，丢进 `webapps` 即可。

**路线 B：修 IDEA Artifact**

Project Structure → Artifacts → 选中 exploded 工件 → 右侧 `WEB-INF/lib` 里 Add Library Files，把 Maven 依赖全加进去。加完重新 Build Artifact。

## 六、验证

1. 重启 Tomcat，先看日志有没有 `startup failed`；
2. `curl -I http://127.0.0.1:8080/admin/` 期望 200 或 302，不是 404；
3. 登录接口跑一次，确认数据库能连上；
4. 再验证一个需要 Redis 的接口，确认依赖齐全。

## 七、下次先看哪一行

遇到 Tomcat 404，顺序固定：

- 先搜日志里的 `startup failed` 和 `Caused by`，有就直接看异常；
- 没有异常再查 path、web.xml、映射；
- 最后才怀疑浏览器缓存和前端路由。


| 层级 | 看什么 | 典型结论 |
|---|---|---|
| 容器 | catalina/localhost 日志 | Context 启动失败 |
| 框架 | Caused by 链 | bean 创建失败 / 类缺失 |
| 应用 | web.xml、spring 配置 | 映射或监听器问题 |
| 前端 | 浏览器 Network | 路径或 baseURL 问题 |

这次之后我把“部署包必须能在干净 Tomcat 上启动”写进了上线清单。本地能跑不代表部署能跑，差的往往就是那几十个 jar。
