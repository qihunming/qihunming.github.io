---
title: Tomcat 9 安装教程：8080 端口与 /admin 上下文
date: 2026-12-03 12:00:00
updated: 2026-12-03 12:00:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - Tomcat
  - JavaWeb
toc: true
---

Tomcat 是绿色包，解压就能跑。这个项目要额外做两件事：端口固定 8080，上下文固定 `/admin`。上下文填错，前端所有请求都会 404。

<!-- more -->

## 一、为什么必须是 9

| 版本 | 包名 | 本项目 |
| --- | --- | --- |
| Tomcat 9 | `javax.servlet` | 用这个 |
| Tomcat 10/11 | `jakarta.servlet` | 不兼容 |

Spring 5.2.18 是 `javax` 时代，换 10 以上要连 Spring 一起换，不是改个配置的事。

## 二、解压与目录

下载 `apache-tomcat-9.0.x.zip`：https://tomcat.apache.org/download-90.cgi

解压到 `D:\dev\tomcat9`，设 `CATALINA_HOME` 指向它。各目录作用：

| 目录 | 内容 |
| --- | --- |
| `bin` | `startup.bat` / `shutdown.bat` |
| `conf` | `server.xml`、`web.xml` |
| `logs` | `catalina.yyyy-mm-dd.log` |
| `webapps` | 部署的应用 |

## 三、启动

```bash
cd /d D:\dev\tomcat9\bin
startup.bat
```

浏览器打开 `http://localhost:8080/`，看到三脚猫就算起来了。停止用 `shutdown.bat`，别直接关窗口。

## 四、端口与 /admin 上下文

`conf/server.xml` 确认端口：

```xml
<Connector port="8080" protocol="HTTP/1.1"
           connectionTimeout="20000"
           URIEncoding="UTF-8"
           redirectPort="8443"/>
```

上下文两种做法，选一种：

1. 把 war 改名成 `admin.war` 丢进 `webapps`，自动以 `/admin` 访问；
2. 在 `server.xml` 的 `<Host>` 里加：

```xml
<Context path="/admin" docBase="D:/dev/workspace/admin/target/admin" reloadable="false"/>
```

注意 Tomcat 不能部署 jar，只认 war 或解压目录。

## 五、JVM 参数

新建 `bin\setenv.bat`，升级 Tomcat 不会覆盖：

```bat
set "JAVA_HOME=D:\dev\jdk9"
set "CATALINA_OPTS=-Xms512m -Xmx1024m -Dfile.encoding=UTF-8 -Duser.timezone=Asia/Shanghai"
```

## 六、验证与排错

访问 `http://localhost:8080/admin/` 返回登录页即成功。失败先看 `logs` 里当天的日志：

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 启动即退出 | 8080 被占 | `netstat -ano` 按端口找 PID，再结束进程 |
| `/admin` 404 | war 名不对 | 改名 `admin.war` |
| 500 | 应用异常 | 看日志第一个 `Caused by` |
| 中文乱码 | 编码不统一 | Connector 加 UTF-8 |

## 七、下一步

容器好了，前端看 [Vue 3](/2026/12/03/vue3-install/)，日志看 [Logback](/2026/12/03/logback-install/)。
