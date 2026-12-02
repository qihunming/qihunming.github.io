---
title: Tomcat 安装与部署（9 / 10.1 怎么选）
date: 2026-11-27 09:30:00
updated: 2026-12-02 20:00:00
categories:
  - 环境搭建
tags:
  - Tomcat
  - JavaWeb
  - Windows
toc: true
---

Tomcat 本身是个绿色包，解压、配一个 `JAVA_HOME`、双击 `startup.bat` 就能跑。真正需要想清楚的是**选哪个大版本**——这一步选错，后面 `javax` 和 `jakarta` 的报错会让你怀疑人生。

<!-- more -->

## 一、版本选择（最容易踩的坑）

| 版本 | Servlet 规范 | 包名 | 适合 |
| --- | --- | --- | --- |
| Tomcat 9.0.x | Servlet 4.0 | `javax.servlet.*` | **传统 SSM / 老项目** |
| Tomcat 10.1.x | Servlet 6.0 | `jakarta.servlet.*` | 新项目、Spring 6+ |
| Tomcat 11.x | Servlet 6.1 | `jakarta.servlet.*` | 最新，尝鲜 |

结论：**SSM（Spring + SpringMVC + MyBatis）老项目一律用 Tomcat 9**；包名从 `javax` 换成 `jakarta` 是从 Tomcat 10 开始的，直接换容器，代码里所有 `javax.servlet` 导入都会编译不过。

Spring Boot 不需要单独装 Tomcat，它内嵌了。

下载地址：https://tomcat.apache.org/download-90.cgi （9）、https://tomcat.apache.org/download-10.cgi （10.1）。

## 二、解压与目录认识

下载 `apache-tomcat-9.0.xx-windows-x64.zip`，解压到 `D:\DevTools\tomcat9`，目录作用：

| 目录 | 放什么 |
| --- | --- |
| `bin` | `startup.bat` / `shutdown.bat`，改端口也在这 |
| `conf` | `server.xml`（端口、虚拟主机）、`tomcat-users.xml`（管理账号） |
| `lib` | 容器级 jar |
| `logs` | `catalina.yyyy-mm-dd.log`，排错第一现场 |
| `webapps` | 部署的应用，一个文件夹 = 一个应用 |
| `work` | JSP 编译产物，可以随便删 |

前提：`JAVA_HOME` 已经指对（见 JDK 那篇）。Tomcat 只认 `JAVA_HOME`，不认 `Path` 里的 java。

## 三、启动

```bat
cd /d D:\DevTools\tomcat9\bin
startup.bat
```

窗口里出现 `Server startup in [xxxx] milliseconds` 就是起来了，浏览器访问：

```
http://localhost:8080/
```

能看到那只三脚猫（Tomcat 欢迎页），说明容器 OK。

关闭用 `shutdown.bat`，**不要直接关窗口**，否则端口可能没释放。

## 四、改端口和编码

`conf/server.xml` 找到这段：

```xml
<Connector port="8080" protocol="HTTP/1.1"
           connectionTimeout="20000"
           redirectPort="8443" />
```

- 端口被占用（常见于装了其他服务）就改成 `8081`、`9090`
- 中文乱码可以在 Connector 上加 `URIEncoding="UTF-8"`

另外 `conf/web.xml` 里确认有：

```xml
<servlet>
  <servlet-name>default</servlet-name>
  <servlet-class>org.apache.catalina.servlets.DefaultServlet</servlet-class>
  ...
</servlet>
```

一般不用动，只要知道静态资源是它处理的。

## 五、部署应用的三种方式

### 1. 直接拷文件夹（最常用）

把编译好的 web 目录拷进 `webapps`：

```
webapps\demo\WEB-INF\classes\...
webapps\demo\index.jsp
```

访问 `http://localhost:8080/demo/`。文件夹名就是 context path。

### 2. 部署 war 包

把 `demo.war` 丢进 `webapps`，Tomcat 会自动解压成 `demo` 目录。

### 3. 配置虚拟目录（不拷进 webapps）

在 `conf/server.xml` 的 `<Host>` 里加：

```xml
<Context path="/demo" docBase="D:/projects/demo/web" reloadable="true" />
```

`reloadable="true"` 改了 class 会自动重载，开发时很方便，生产别开。

## 六、看日志排错

启动失败先看 `logs/catalina.yyyy-mm-dd.log`，最常见的几类：

| 日志关键字 | 含义 | 处理 |
| --- | --- | --- |
| `Address already in use: bind` | 8080 被占 | 命令行 netstat 查 8080 的 PID 后结束进程，或改端口 |
| `JAVA_HOME is not defined correctly` | 环境变量不对 | 检查 `JAVA_HOME` 指向 JDK 根目录 |
| `ClassNotFoundException: javax.servlet...` | 用了 Tomcat 10 跑 javax 项目 | 换 Tomcat 9，或改代码包名 |
| `SEVERE: Error deploying` | war 结构不对 | 确认 `WEB-INF/web.xml` 和 `classes` 在正确层级 |

## 七、要不要配管理员账号

要用 `http://localhost:8080/manager` 网页部署才需要。编辑 `conf/tomcat-users.xml`：

```xml
<role rolename="manager-gui"/>
<user username="admin" password="换成你的密码" roles="manager-gui"/>
```

生产环境不建议开 manager。

## 八、下一步

Tomcat 起来之后，SSM 项目就是往里丢一个 war；想看具体怎么搭工程，见 [SSM 项目配置](/tags/SSM/)。
