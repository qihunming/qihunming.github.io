---
title: SLF4J + Logback 使用教程：分文件、滚动与 MDC
date: 2026-12-03 17:30:00
updated: 2026-12-03 17:30:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - Logback
  - SLF4J
toc: true
---

日志的价值在出事那十分钟。业务日志能复盘流程，错误日志能直接定位堆栈，前提是两者分开、格式统一、该带上下文的都带上。

<!-- more -->

## 一、API 用法

```java
private static final Logger log = LoggerFactory.getLogger(UserService.class);

log.debug("查询用户 id={}", id);
log.info("登录成功 user={} ip={}", name, ip);
log.error("登录失败 user={}", name, e);
```

注意三点：

- 用 `{}` 占位，不要字符串拼接；
- 异常对象放最后一个参数，否则堆栈丢失；
- 类名取 `getClass()` 或写死当前类，别用 `getClass()` 的父类。

## 二、级别怎么选

| 级别 | 用途 | 生产是否输出 |
| --- | --- | --- |
| `DEBUG` | 参数、分支细节 | 一般关 |
| `INFO` | 关键业务动作 | 是 |
| `WARN` | 可恢复异常 | 是 |
| `ERROR` | 需要人处理 | 是，单独文件 |

生产 root 设 INFO，自己包设 DEBUG 临时排查，查完调回去。

## 三、配置结构

`logback.xml` 里三块：appender 决定写到哪，logger 决定谁写，root 兜底。业务日志用 `ThresholdFilter` 卡 INFO，错误日志用 `LevelFilter` 只收 ERROR：

```xml
<filter class="ch.qos.logback.classic.filter.LevelFilter">
  <level>ERROR</level>
  <onMatch>ACCEPT</onMatch>
  <onMismatch>DENY</onMismatch>
</filter>
```

## 四、滚动与保留

```xml
<rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
  <fileNamePattern>logs/business.%d{yyyy-MM-dd}.%i.log</fileNamePattern>
  <maxFileSize>20MB</maxFileSize>
  <maxHistory>30</maxHistory>
  <totalSizeCap>2GB</totalSizeCap>
</rollingPolicy>
```

按天加按大小切，`maxHistory` 控制保留天数。没有上限的日志文件，迟早把磁盘写满。

## 五、MDC 追请求

```java
MDC.put("traceId", UUID.randomUUID().toString().substring(0, 8));
try {
    // 业务
} finally {
    MDC.clear();
}
```

格式里加 `%X{traceId}`，一次请求的所有日志就能串起来。异步线程要手动传递 MDC，不会自动继承。

## 六、日志规范

- 不打密码、token 全文、身份证号；
- 不打大对象和完整 SQL 结果集；
- 异常必须带 `e`，只打 `e.getMessage()` 等于没打；
- 循环里不要逐条 INFO，合并成一条汇总。

## 七、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 没有日志 | 缺 logback-classic | 补依赖 |
| 重复输出 | appender 叠加 | 检查 additivity |
| 文件不生成 | 目录无权限 | 换路径或建目录 |
| 行号看不到 | pattern 没写 | 加 `%line`（影响性能，慎用） |

## 八、小结

单篇到此结束，整体怎么拼看 [全栈开发教程](/2026/12/03/fullstack-dev-guide/)。
