---
title: JDK 9 使用教程：javac、jshell 与必须绕开的语法
date: 2026-12-03 13:30:00
updated: 2026-12-03 13:30:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - JDK
  - Java
toc: true
---

日常其实只用三条命令：`javac` 编译、`java` 运行、`jar` 打包。真正需要记在心里的是另一件事：这套环境编不了 Java 10 以后的语法。

<!-- more -->

## 一、编译与运行

不依赖 IDE，纯命令行跑一个类：

```bash
javac -encoding UTF-8 -d out src/com/example/Main.java
java -cp out com.example.Main
```

`-d out` 让包结构输出到 `out`，`-cp` 指定类路径。多人协作时统一加 `-encoding UTF-8`，否则中文注释在 GBK 终端下会报错。

## 二、打成 jar

```bash
jar cf app.jar -C out .
```

这样打出来的包没有入口，直接 `java -jar` 会提示 no main manifest attribute。要带入口就加清单：

```bash
jar cfe app.jar com.example.Main -C out .
```

## 三、jshell 试代码

JDK 9 自带 jshell，验证一个 API 或一段逻辑比新建类快得多：

```bash
jshell
jshell> List.of(1, 2, 3)
jshell> "abc".chars().count()
```

## 四、语法红线

| 写法 | 起始版本 | 本项目 |
| --- | --- | --- |
| `var x = ...` | 10 | 不能用 |
| 文本块（三个连续双引号） | 13 预览 / 15 正式 | 不能用 |
| `switch` 箭头表达式 | 14 | 不能用 |
| `record Point(int x, int y)` | 16 | 不能用 |
| `instanceof` 模式匹配 | 16 | 不能用 |
| `List.of` / `Map.of` | 9 | 可以用 |
| 接口私有方法 | 9 | 可以用 |

Maven 里把 `maven.compiler.release` 设为 9，误用这些写法会在编译期直接失败，比运行期才发现强。

## 五、版本相关报错

| 报错 | 含义 | 处理 |
| --- | --- | --- |
| `UnsupportedClassVersionError` | 用低版本 JDK 跑高版本 class | 统一编译与运行版本 |
| `无效的源发行版 9` | IDE 语言级别不对 | 改 Project SDK 与语言级别 |
| `找不到符号 var` | 用了 10 的语法 | 改成显式类型 |

## 六、小结

JDK 9 的使用没什么花活，关键是守住版本边界。接着看 [Maven 与 npm 使用](/2026/12/03/maven-npm-usage/)。
