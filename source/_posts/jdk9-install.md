---
title: JDK 9 安装教程：给项目标准环境配一套能用的 Java
date: 2026-12-03 09:00:00
updated: 2026-12-03 09:00:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - JDK
  - Java
  - Windows
toc: true
---

这套项目锁的是 Java 9，不是因为它新，而是因为线上就是 9。版本装错，后面 Maven、Tomcat、IDEA 会一路跟着歪，`UnsupportedClassVersionError` 只是第一个报警。

<!-- more -->

## 一、为什么是 9，而不是 17 或 21

| 版本 | 本项目 | 说明 |
| --- | --- | --- |
| Java 8 | 可用 | 兼容，但项目按 9 编译 |
| **Java 9** | **标准** | 编译目标与运行环境 |
| Java 10+ | 禁止 | 语法与 API 可能编不过 |

Java 9 在 2018 年就停止公开更新了，只作为兼容运行环境用。平时的个人项目推荐 17/21，但这份环境必须按 9 装，代码也不要用 10 之后的写法（`var`、文本块、`record`、`switch` 箭头都是 10 以后才有的）。

## 二、下载

Oracle 的 9 已经很难拿到，用 Azul Zulu 9 最省事，免费、免注册：

- 下载页：https://www.azul.com/downloads/?version=java-9&os=windows&package=jdk&show-old-builds=true#zulu
- 或者一条命令：`winget install -e --id Azul.Zulu.9.JDK`

装完默认在 `C:\Program Files\Zulu\zulu-9`，用 `where.exe java` 确认实际位置。

## 三、环境变量

只需要两个：`JAVA_HOME` 和 `Path`。

| 变量 | 值 | 注意 |
| --- | --- | --- |
| `JAVA_HOME` | `C:\Program Files\Zulu\zulu-9` | 指向 JDK 根目录，不是 `bin` |
| `Path` | `%JAVA_HOME%\bin` | 放在最前面，避免被旧 JDK 抢 |

用管理员 PowerShell 一次写完：

```powershell
[Environment]::SetEnvironmentVariable('JAVA_HOME','C:\Program Files\Zulu\zulu-9','Machine')
$p = [Environment]::GetEnvironmentVariable('Path','Machine')
[Environment]::SetEnvironmentVariable('Path', "%JAVA_HOME%\bin;$p", 'Machine')
```

## 四、验证

新开一个终端：

```bash
java -version
javac -version
echo %JAVA_HOME%
```

期望看到：

```
java version "9.0.7"
javac 9.0.7
C:\Program Files\Zulu\zulu-9
```

`java` 和 `javac` 版本必须一致；不一致就是 `Path` 里还有别的 JDK 排在前面。

## 五、和其他 JDK 共存

机器上还装了 17 或 21 时，不要让它们抢 `Path`，只在 IDEA 里给别的项目单独指定 SDK。命令行要保持 9 命中，执行：

```bash
where java
```

看第一条是不是 Zulu 9 的路径。不是就把 `%JAVA_HOME%\bin` 提到最前。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 显示 1.8 或 17 | Path 有旧版本 | 把 9 的 bin 提前 |
| `JAVA_HOME` 正确但版本不变 | 终端没重开 | 关掉所有终端再开 |
| Maven 报 JAVA_HOME 不对 | 变量带了引号或分号 | 去掉引号和结尾分号 |
| IDEA 提示 JDK 无效 | 选到了 JRE | 选 JDK 根目录 |

## 七、下一步

装完 JDK，接着配 [Maven 与 npm](/2026/12/03/maven-npm-install/)，然后才是容器 [Tomcat 9](/2026/12/03/tomcat9-install/)。
