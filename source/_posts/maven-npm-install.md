---
title: Maven 3.9 与 npm 安装教程：把构建工具一次配齐
date: 2026-12-03 09:30:00
updated: 2026-12-03 09:30:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - Maven
  - npm
  - Windows
toc: true
---

后端靠 Maven 拉依赖、打 war，前端靠 npm 装包、出 `dist`。这两个工具本身不写业务代码，但依赖下不下来、包打不出来，基本都是它们没配好。

<!-- more -->

## 一、版本对应

| 工具 | 版本 | 依赖 |
| --- | --- | --- |
| Maven | 3.9.x | 需要 JDK 8+，本项目跑在 9 |
| Node.js | 22 LTS | 自带 npm 10 |
| vue-cli | 5.0.x | 必须配 Node 18+ |

## 二、装 Maven

1. 下载 `apache-maven-3.9.x-bin.zip`：https://maven.apache.org/download.cgi
2. 解压到 `D:\dev\apache-maven-3.9.9`，确认 `bin\mvn.cmd` 存在
3. 新建 `MAVEN_HOME` 指向该目录，`Path` 追加 `%MAVEN_HOME%\bin`

验证：

```bash
mvn -v
```

要同时看到 Maven 3.9.x 和 `Java version: 9.0.7`。只看到 Maven 版本不对，说明它读到了别的 JDK。

## 三、settings.xml：仓库与镜像

编辑 `conf\settings.xml`，改两处就够：

```xml
<settings>
  <localRepository>D:/dev/m2repo</localRepository>
  <mirrors>
    <mirror>
      <id>aliyun</id>
      <mirrorOf>central</mirrorOf>
      <name>Aliyun Public</name>
      <url>https://maven.aliyun.com/repository/public</url>
    </mirror>
  </mirrors>
</settings>
```

只镜像 `central`，不要把 `*` 全指过去，否则私服或快照仓库会拉不到。

## 四、装 Node 与 npm

用 nvm-windows 管版本，换 Node 不用卸载重装：

```bash
nvm install 22
nvm use 22
node -v
npm -v
```

然后换国内源：

```bash
npm config set registry https://registry.npmmirror.com
```

## 五、产物约定

| 工具 | 命令 | 产物 | 去向 |
| --- | --- | --- | --- |
| Maven | `mvn clean package` | `target/admin.war` | Tomcat `webapps` |
| Maven | IDEA artifact | `war exploded` | 开发时热部署 |
| npm | `npm run build` | `dist/` | Tomcat `webapps/admin` |

配置表里写的是“打包 jar”，但 Tomcat 只认 war 和解压目录，jar 不能直接部署。实际以 war 为准，原因在 [Tomcat 9 安装教程](/2026/12/03/tomcat9-install/) 里说清楚。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 依赖下载卡住 | 没配镜像 | `settings.xml` 加阿里云 |
| `mvn` 提示 JAVA_HOME | 变量指向 bin | 改成 JDK 根目录 |
| `npm install` 报证书错误 | 代理或镜像错 | 换 `npmmirror` |
| vue-cli 报 OpenSSL | 用了 4.x | 升到 5.0.x |

## 七、下一步

构建工具就绪，可以搭后端骨架：[Spring MVC 5.2.18](/2026/12/03/springmvc-install/) 和 [MyBatis 3](/2026/12/03/mybatis-install/)。
