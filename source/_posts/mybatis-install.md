---
title: MyBatis 3 安装教程：依赖、驼峰映射与 Mapper 骨架
date: 2026-12-03 10:30:00
updated: 2026-12-03 10:30:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - MyBatis
  - Java
toc: true
---

MyBatis 的“安装”只有三件事：引对依赖、把 `mapUnderscoreToCamelCase` 打开、让 Mapper 接口和 XML 对上号。第三件事没做对，启动就报 `Invalid bound statement`。

<!-- more -->

## 一、依赖

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| mybatis | 3.5.x | 核心 |
| mybatis-spring | 2.0.x | 3.x 要 Spring 6，别升 |
| mysql-connector-j | 8.0.33 | 8.x 驱动 |
| HikariCP | 4.0.3 | 5.x 要 Java 11 |

```xml
<dependency>
  <groupId>org.mybatis</groupId>
  <artifactId>mybatis</artifactId>
  <version>3.5.16</version>
</dependency>
<dependency>
  <groupId>org.mybatis</groupId>
  <artifactId>mybatis-spring</artifactId>
  <version>2.0.7</version>
</dependency>
```

## 二、mybatis-config.xml

```xml
<configuration>
  <settings>
    <setting name="mapUnderscoreToCamelCase" value="true"/>
    <setting name="logImpl" value="SLF4J"/>
  </settings>
  <typeAliases>
    <package name="com.example.admin.entity"/>
  </typeAliases>
</configuration>
```

驼峰映射打开后，`user_name` 才能自动进 `userName`，否则查出来全是 null。

## 三、和 Spring 整合

```xml
<bean id="sqlSessionFactory" class="org.mybatis.spring.SqlSessionFactoryBean">
  <property name="dataSource" ref="dataSource"/>
  <property name="configLocation" value="classpath:mybatis-config.xml"/>
  <property name="mapperLocations" value="classpath*:mapper/*.xml"/>
</bean>

<bean class="org.mybatis.spring.mapper.MapperScannerConfigurer">
  <property name="basePackage" value="com.example.admin.mapper"/>
</bean>
```

## 四、目录约定

```
resources/mapper/UserMapper.xml
java/com/example/admin/mapper/UserMapper.java
```

XML 的 `namespace` 必须等于接口全限定名，`id` 必须等于方法名，这两条错一个字就绑不上。

## 五、验证

启动时看日志有没有 Mapper 注册信息，然后跑一个最小查询：

```java
User u = userMapper.selectById(1L);
```

返回对象字段有值，说明驼峰映射和 SQL 都通了。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| Invalid bound statement | namespace 或 id 不匹配 | 逐字核对 |
| 字段全为 null | 驼峰映射没开 | `mapUnderscoreToCamelCase=true` |
| XML 找不到 | 没打进 war | `mapperLocations` 用 `classpath*:` |
| 事务不生效 | 没配事务管理器 | 加 `DataSourceTransactionManager` |

## 七、下一步

数据层通了，写接口看 [Spring MVC 使用教程](/2026/12/03/springmvc-usage/)，登录态看 [Redis](/2026/12/03/redis-install/)。
