---
title: SLF4J + Logback 安装教程：业务日志和错误日志分家
date: 2026-12-03 13:00:00
updated: 2026-12-03 13:00:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - Logback
  - SLF4J
  - Java
toc: true
---

日志不是“能打印就行”。业务日志和错误日志混在一个文件里，出问题时只能靠 grep 碰运气。这套的标准是 SLF4J 做门面、Logback 做实现，两个文件分开写。

<!-- more -->

## 一、依赖

| 依赖 | 版本 | 作用 |
| --- | --- | --- |
| slf4j-api | 1.7.36 | 门面，代码只依赖它 |
| logback-classic | 1.2.13 | 实现，带配置 |
| logback-core | 1.2.13 | 被 classic 传递引入 |

```xml
<dependency>
  <groupId>org.slf4j</groupId>
  <artifactId>slf4j-api</artifactId>
  <version>1.7.36</version>
</dependency>
```

版本要成对：Logback 1.2.x 配 SLF4J 1.7.x，别混 2.0，否则启动报找不到绑定；真正需要的是 `logback-classic`，它会把 `logback-core` 一起带进来。

## 二、logback.xml

放在 `src/main/resources/logback.xml`：

```xml
<configuration>
  <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{HH:mm:ss.SSS} %-5level [%thread] %logger{36} - %msg%n</pattern>
    </encoder>
  </appender>

  <appender name="BIZ" class="ch.qos.logback.core.rolling.RollingFileAppender">
    <file>logs/business.log</file>
    <rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
      <fileNamePattern>logs/business.%d{yyyy-MM-dd}.%i.log</fileNamePattern>
      <maxFileSize>20MB</maxFileSize>
      <maxHistory>30</maxHistory>
    </rollingPolicy>
    <encoder>
      <pattern>%d{yyyy-MM-dd HH:mm:ss.SSS} %-5level %logger{36} - %msg%n</pattern>
    </encoder>
    <filter class="ch.qos.logback.classic.filter.ThresholdFilter">
      <level>INFO</level>
    </filter>
  </appender>

  <appender name="ERROR" class="ch.qos.logback.core.rolling.RollingFileAppender">
    <file>logs/error.log</file>
    <filter class="ch.qos.logback.classic.filter.LevelFilter">
      <level>ERROR</level>
      <onMatch>ACCEPT</onMatch>
      <onMismatch>DENY</onMismatch>
    </filter>
    <rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
      <fileNamePattern>logs/error.%d{yyyy-MM-dd}.%i.log</fileNamePattern>
      <maxFileSize>20MB</maxFileSize>
      <maxHistory>60</maxHistory>
    </rollingPolicy>
    <encoder>
      <pattern>%d{yyyy-MM-dd HH:mm:ss.SSS} %-5level [%thread] %logger{36} - %msg%n</pattern>
    </encoder>
  </appender>

  <logger name="com.example.admin" level="DEBUG" additivity="false">
    <appender-ref ref="BIZ"/>
    <appender-ref ref="ERROR"/>
  </logger>

  <root level="INFO">
    <appender-ref ref="CONSOLE"/>
  </root>
</configuration>
```

## 三、分文件的逻辑

- `ThresholdFilter` 设 INFO：业务日志收 INFO 及以上；
- `LevelFilter` 只收 ERROR：错误单独一份，处理告警时不用翻业务流水；
- `additivity=false`：避免同一个日志被 root 再写一遍。

## 四、验证

启动后看 `logs` 目录是否生成两个文件，打一条 info 和一条 error：

```java
log.info("订单查询 uid={}", uid);
log.error("登录失败 user={}", name, e);
```

info 只进 business，error 两份都进。

## 五、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 启动无日志输出 | 缺 logback-classic | 补实现依赖 |
| 提示多个 SLF4J 绑定 | 有 log4j 或 slf4j 2.x | 排除冲突 |
| 文件没生成 | 路径无写权限 | 改相对 `logs/` 或绝对路径 |
| 日志重复两遍 | additivity 没关 | 设 false |

## 六、下一步

输出规范看 [Logback 使用教程](/2026/12/03/logback-usage/)，整体串联看 [全栈开发教程](/2026/12/03/fullstack-dev-guide/)。
