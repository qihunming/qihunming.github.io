---
title: MyBatis 3 使用教程：Mapper、驼峰映射与动态 SQL
date: 2026-12-03 15:00:00
updated: 2026-12-03 15:00:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - MyBatis
  - MySQL
toc: true
---

MyBatis 的写法很固定：接口定义方法，XML 写 SQL，参数靠 `@Param` 或对象传。真正需要小心的是命名和驼峰，一旦对不上就是一片 null。

<!-- more -->

## 一、接口与 XML

```java
public interface UserMapper {
    User selectById(Long id);
    List<User> selectByName(@Param("name") String name);
}
```

```xml
<mapper namespace="com.example.admin.mapper.UserMapper">
  <select id="selectById" resultType="com.example.admin.entity.User">
    SELECT * FROM t_user WHERE id = #{id}
  </select>
</mapper>
```

`namespace` 是接口全名，`id` 是方法名，`resultType` 是返回类型。三者错一个就绑不上。

## 二、驼峰映射

数据库 `user_name`，实体 `userName`，靠这一个开关：

```xml
<setting name="mapUnderscoreToCamelCase" value="true"/>
```

没开就老老实实写 `resultMap`：

```xml
<resultMap id="userMap" type="User">
  <id column="id" property="id"/>
  <result column="user_name" property="userName"/>
</resultMap>
```

## 三、动态 SQL

```xml
<select id="search" resultType="User">
  SELECT * FROM t_user
  <where>
    <if test="name != null and name != ''">
      AND user_name LIKE CONCAT('%', #{name}, '%')
    </if>
    <if test="status != null">
      AND status = #{status}
    </if>
  </where>
</select>
```

`<where>` 会自动处理多余的 AND，比手拼字符串安全。

## 四、参数传递

| 方法参数 | XML 里怎么取 |
| --- | --- |
| 单个简单类型 | `#{id}` 任意名字 |
| 多个参数 | `@Param` 后按名字取 |
| 对象 | `#{userName}` |
| Map | `#{key}` |

多个参数不加 `@Param`，XML 里只能用 `param1`、`arg0`，可读性极差。

## 五、事务

Spring 配置事务管理器后，Service 上加注解即可：

```java
@Transactional(rollbackFor = Exception.class)
public void saveOrder(Order order) {
    orderMapper.insert(order);
    stockMapper.reduce(order.getSkuId(), order.getQty());
}
```

只写 `@Transactional` 默认只回滚 `RuntimeException`，受检异常要显式写 `rollbackFor`。

## 六、分页

数据量不大时直接 SQL 分页：

```sql
SELECT * FROM t_user ORDER BY id DESC LIMIT #{offset}, #{size}
```

要总条数就再查一次 `COUNT(*)`。别在 Java 里查全量再 `subList`，数据一多就拖垮内存。

## 七、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| Invalid bound statement | namespace 或 id 错 | 逐字核对 |
| 字段 null | 驼峰没开 | 开开关或写 resultMap |
| 更新影响 0 行 | 参数名对不上 | 加 `@Param` |
| 事务不回滚 | 异常类型不符 | 指定 `rollbackFor` |

## 八、小结

数据层结束，看 [Redis 使用](/2026/12/03/redis-usage/) 把登录态接上。
