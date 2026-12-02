---
title: MySQL 8 安装教程：records 库、utf8mb4 与独立账号
date: 2026-12-03 11:00:00
updated: 2026-12-03 11:00:00
categories:
  - 环境搭建
tags:
  - 全栈手册
  - MySQL
  - Windows
toc: true
---

MySQL 装起来不难，难在默认值：字符集可能不是 `utf8mb4`，时区可能是 UTC，账号习惯直接用 root。这三件事不改，上线后就是乱码、差 8 小时和权限事故。

<!-- more -->

## 一、安装方式

用 MySQL Installer 装 8.0.x，只勾 Server 和 Workbench：

| 步骤 | 操作 | 说明 |
| --- | --- | --- |
| 1 | 运行 installer | 官网下载，约 300 MB |
| 2 | 选 Custom，只加 Server 8.0.x | 不必装全家桶 |
| 3 | 端口 3306，服务名 MySQL80 | 勾选开机自启 |
| 4 | 设置 root 密码 | 记牢，后面建库要用 |

8.4 也能用，但它默认禁用 `mysql_native_password`，老驱动会连不上，新手直接 8.0.x 更稳。

## 二、字符集与时区

改 `C:\ProgramData\MySQL\MySQL Server 8.0\my.ini`：

```ini
[mysqld]
character-set-server=utf8mb4
collation-server=utf8mb4_0900_ai_ci
default-time-zone='+08:00'
max_connections=200
```

改完重启服务：

```bash
net stop MySQL80
net start MySQL80
```

## 三、建库与账号

库名固定 `records`，字符集 `utf8mb4`：

```sql
CREATE DATABASE records
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

CREATE USER 'records'@'localhost' IDENTIFIED BY '你的密码';
GRANT ALL PRIVILEGES ON records.* TO 'records'@'localhost';
FLUSH PRIVILEGES;
```

应用一律用 `records` 账号，不要用 root 连接。

## 四、验证

```sql
SHOW VARIABLES LIKE 'character_set_server';
SHOW VARIABLES LIKE 'time_zone';
SELECT VERSION();
```

期望 `utf8mb4`、`+08:00`、`8.0.x`。

## 五、客户端

Navicat 或 DBeaver 都可以，连接时填 `127.0.0.1:3306`、`records` 账号。Navicat 的安装细节见 [Navicat 安装](/tags/Navicat/)。

## 六、常见坑

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| Public Key Retrieval | 8.x 认证插件 | 连接串加 `allowPublicKeyRetrieval=true` |
| 时间差 8 小时 | 服务器时区 UTC | `default-time-zone='+08:00'` |
| 中文问号 | 字符集不是 utf8mb4 | 改 ini 并重建库 |
| 服务起不来 | 改了 `lower_case_table_names` | 旧数据目录不要动这一项 |

## 七、下一步

库好了，接 [Redis](/2026/12/03/redis-install/) 存登录态，然后写 [MyBatis 3](/2026/12/03/mybatis-install/)。
