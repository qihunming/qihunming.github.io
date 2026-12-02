---
title: Navicat 安装与连接 MySQL（含免费替代方案）
date: 2026-11-25 09:30:00
updated: 2026-12-02 20:00:00
categories:
  - 环境搭建
tags:
  - Navicat
  - MySQL
  - 数据库工具
toc: true
---

Navicat 的价值只有一句话：**把「改个数据」这件事变得不需要写 SQL**。表设计、数据编辑、导入导出、备份还原、SSH 隧道，点点鼠标就完事。

<!-- more -->

## 一、先解决授权问题

Navicat 是商业软件，官方渠道里可以合法用的是这几种：

| 方案 | 说明 | 地址 |
| --- | --- | --- |
| Navicat Premium Lite | 官方**免费**版，功能精简（不含建模、数据传输等高级功能） | https://www.navicat.com.cn/download/navicat-premium-lite |
| 14 天试用 | 全功能试用，到期需购买 | https://www.navicat.com.cn/download/navicat-premium |
| 教育版 | 在校师生可申请，价格很低 | 官网「教育」页面 |
| 替代品 DBeaver CE | 完全免费开源，支持几乎所有数据库 | https://dbeaver.io/download/ |

网上流传的「注册机、激活补丁」一律不要碰：来源不可控，常见的是打包了木马；商用环境被查到也是实打实的侵权。

## 二、下载与安装

1. 官网选 Windows 64 位，下载 `navicat*.exe`
2. 安装路径建议纯英文，例如 `D:\DevTools\Navicat`
3. 组件按默认，安装完先别急着连接，确认 MySQL 服务是起着的

如果是绿色版（解压即用），直接运行 `navicat.exe` 即可，但同样要确认来源可靠。

## 三、连接 MySQL

点击左上「连接 → MySQL」，填这几项：

| 字段 | 填什么 |
| --- | --- |
| 连接名 | `本地-3306`（自己认得出就行） |
| 主机 | `localhost` 或 `127.0.0.1` |
| 端口 | `3306`（改过就填实际端口） |
| 用户名 | `root` 或你的业务账号 |
| 密码 | 对应密码 |

点「测试连接」，绿色通过后保存。第一次连不上，90% 是下面三种原因：

| 报错 | 原因 | 处理 |
| --- | --- | --- |
| `2003 - Can't connect to MySQL server` | 服务没起 / 端口错 | `services.msc` 看 MySQL 服务状态；命令行用 netstat 查 3306 有没有在监听 |
| `1045 - Access denied` | 密码错或账号无远程权限 | 用 root 本地登录后 `ALTER USER` 重置密码 |
| `plugin caching_sha2_password ...` | MySQL 8 默认认证插件 | 改用户插件为 `mysql_native_password`，或升级客户端 |

MySQL 8 下如果必须用旧插件：

```sql
ALTER USER 'root'@'localhost'
IDENTIFIED WITH mysql_native_password BY '新密码';
FLUSH PRIVILEGES;
```

## 四、日常最常用的四个操作

### 1. 直接改数据

打开表 → 点「数据」页 → 双击单元格直接改 → `Ctrl + S` 保存。改之前建议先 `备份` 或 `导出` 这张表。

### 2. 导入导出

- 单表：右键表 →「导出向导」→ 选 Excel / CSV / SQL
- 整库：右键库 →「转储 SQL 文件」→ 结构和数据

导入 Excel 时注意两点：**首行是否是列名**、**日期和数字的格式**，选错了会整列变字符串。

### 3. 执行 SQL

`查询 → 新建查询`，支持多语句，`Ctrl + R` 运行。常用：

```sql
-- 看表结构
SHOW CREATE TABLE `order_info`;

-- 查慢查询日志开关
SHOW VARIABLES LIKE 'slow_query_log';
```

### 4. SSH 隧道连服务器数据库

服务器上的 MySQL 只监听 127.0.0.1 时，用 Navicat 的 SSH 页签：

| 字段 | 值 |
| --- | --- |
| 主机 | 服务器公网 IP |
| 端口 | 22 |
| 用户名 | ssh 账号 |
| 验证方式 | 密码或私钥 |

然后「常规」页签里主机填 `localhost`、端口 `3306`——**这部分是相对于服务器来说的**，不是相对你本机。

## 五、几个容易被忽略的设置

1. **关闭自动提交**：工具 → 选项 → 常规，避免误操作直接落库。
2. **保留连接**：连接属性里设「保持连接间隔 60 秒」，长时间开着不中断。
3. **只读连接**：给查询账号只授 `SELECT`，防手滑。
4. **导入大文件**：超过几十 MB 用「运行 SQL 文件」，别用逐行插入。

## 六、替代方案对比

| 工具 | 免费 | 特点 |
| --- | --- | --- |
| Navicat Premium Lite | ✅ | 界面熟悉，功能够日常 |
| DBeaver CE | ✅ | 开源，支持库最多，插件生态好 |
| HeidiSQL | ✅ | 轻量， Windows 原生，启动快 |
| DataGrip | 收费（IDEA 同厂） | 和 IDEA 体验一致 |

日常改数据用 Navicat Lite 就行；要做数据迁移、跨库同步，DBeaver 更稳。
