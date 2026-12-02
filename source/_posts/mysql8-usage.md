---
title: MySQL 8 使用教程：建表、索引与备份
date: 2026-12-03 15:30:00
updated: 2026-12-03 15:30:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - MySQL
toc: true
---

库是 `records`，字符集 `utf8mb4`。表怎么建、索引怎么加、数据怎么备份，决定这套系统三个月后是顺手还是难维护。

<!-- more -->

## 一、建表约定

```sql
CREATE TABLE t_user (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_name VARCHAR(50) NOT NULL,
  password VARCHAR(100) NOT NULL,
  status TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_name (user_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

几条固定习惯：

| 项 | 约定 | 原因 |
| --- | --- | --- |
| 主键 | `BIGINT UNSIGNED` 自增 | 避免 int 溢出 |
| 时间 | `DATETIME` 带默认值 | 不用应用层补 |
| 金额 | `DECIMAL(10,2)` | 不用 float |
| 字符集 | `utf8mb4` | 支持 emoji |
| 表名 | `t_` 前缀 | 和应用类区分 |

## 二、常用 SQL

```sql
INSERT INTO t_user (user_name, password) VALUES ('admin', 'hash');
UPDATE t_user SET status = 0 WHERE id = 1;
DELETE FROM t_user WHERE id = 1;
SELECT * FROM t_user WHERE status = 1 ORDER BY id DESC LIMIT 20;
```

删除优先软删（`status` 置 0），物理删除留给归档任务。

## 三、索引

只在真正会查的列上建：

```sql
CREATE INDEX idx_user_status ON t_user (status);
```

看执行计划确认命中：

```sql
EXPLAIN SELECT * FROM t_user WHERE status = 1;
```

`type` 出现 `ALL` 就是全表扫，`key` 为 NULL 说明索引没用上。联合索引注意最左前缀，`(a, b)` 查 `b` 单独用不上。

## 四、账号与权限

应用账号只给本库权限：

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON records.* TO 'records'@'localhost';
```

不要给 `ALL PRIVILEGES`，更不要用 root。

## 五、备份与恢复

```bash
mysqldump -u records -p --default-character-set=utf8mb4 records > records_20261203.sql
mysql -u records -p records < records_20261203.sql
```

备份文件带日期，别用 `backup.sql` 这种名字，过两周就分不清哪份最新。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 中文乱码 | 库或连接不是 utf8mb4 | 统一字符集 |
| 查询慢 | 全表扫 | 加索引，看 EXPLAIN |
| 时间不对 | 时区 UTC | 配 `+08:00` |
| 导入报错 | 字符集不匹配 | 导出时指定 utf8mb4 |

## 七、小结

数据层讲完，继续 [Redis 使用](/2026/12/03/redis-usage/)。
