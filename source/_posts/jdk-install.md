---
title: JDK 安装与多版本切换（Windows）
date: 2026-11-28 09:30:00
updated: 2026-12-02 20:00:00
categories:
  - 环境搭建
tags:
  - JDK
  - Java
  - Windows
toc: true
---

装 JDK 是 Java 一切的开始，但真正让人卡住的从来不是下载，而是 `JAVA_HOME` 到底该指向哪一层、`Path` 里要不要带 `bin`、装了两个版本怎么切。

<!-- more -->

## 一、选哪个 JDK

| 方案 | 版本 | 适用 | 下载地址 |
| --- | --- | --- | --- |
| Eclipse Temurin（推荐） | 21 LTS / 17 LTS | 免费、开源，企业也在用 | https://adoptium.net/temurin/releases/ |
| Oracle JDK | 21 / 17 | 需要 Oracle 官方支持 | https://www.oracle.com/java/technologies/downloads/ |
| Microsoft OpenJDK | 21 | 和 Windows 集成好 | https://learn.microsoft.com/java/openjdk/download |

选 **Temurin 21（LTS）** 就够了，装完能一直用到 2028 年左右的生态。注意下载的是 **JDK**（带编译器），不是 JRE。

## 二、安装

Temurin 的 `.msi` 安装包记得勾选两项：

- **Set JAVA_HOME variable**：自动写环境变量
- **Add to PATH**：把 `bin` 加进 Path

如果安装包没勾，或者你下的是 `.zip` 解压版，就手动配。

## 三、手动配环境变量

假设解压到 `D:\DevTools\jdk-21`。

1. `Win + R` 输入 `sysdm.cpl` → 高级 → 环境变量
2. 新建**系统变量**：

| 变量名 | 变量值 |
| --- | --- |
| `JAVA_HOME` | `D:\DevTools\jdk-21` |

3. 编辑 `Path`，**新增一行**（不要覆盖原有内容）：

```
%JAVA_HOME%\bin
```

> 关键点：`JAVA_HOME` 指向 JDK 根目录（里面能看到 `bin`、`lib`、`jre` 的那一层），**不要**写成 `...\jdk-21\bin`。`Path` 里才写 `%JAVA_HOME%\bin`。

## 四、验证

重开一个终端（旧窗口读不到新环境变量），依次执行：

```bash
java -version
javac -version
echo %JAVA_HOME%
```

正常输出类似：

```
java version "21.0.5" 2024-10-15 LTS
javac 21.0.5
D:\DevTools\jdk-21
```

`java` 和 `javac` 版本号必须一致，不一致说明 Path 里还有别的 JDK 排在前面。

## 五、装了两个版本怎么切

Windows 没有 `update-alternatives`，最简单的做法是让 `JAVA_HOME` 指到一个**软链接**，切换时只改链接指向。

用管理员权限打开 CMD：

```bat
mklink /D D:\DevTools\jdk-current D:\DevTools\jdk-21
```

然后 `JAVA_HOME` 固定写 `D:\DevTools\jdk-current`。以后切版本：

```bat
rmdir D:\DevTools\jdk-current
mklink /D D:\DevTools\jdk-current D:\DevTools\jdk-17
```

重开终端即生效。IDEA 之类的工具在它自己的设置里选 JDK，不受这里影响。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `'java' 不是内部或外部命令` | Path 没配或没重开终端 | 补 `%JAVA_HOME%\bin`，重开 CMD |
| `javac` 能找到、`java` 报错 | Path 里有旧 JRE 抢先 | 把 JDK 的 bin 移到最前 |
| `JAVA_HOME` 生效但版本没变 | 存在多个 JDK | `where java` 看实际命中哪个 |
| IDEA 里报 “JDK is not valid” | 选到了 JRE 目录 | 选 JDK 根目录 |

## 七、接下来

JDK 装好后，如果要跑传统 JavaWeb，下一个是 [Tomcat](/tags/Tomcat/)；如果直接上 Spring Boot，它自带内嵌 Tomcat，装完 JDK 就能开工。
