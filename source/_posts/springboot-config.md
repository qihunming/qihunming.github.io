---
title: Spring Boot 配置与使用（从骨架到打包上线）
date: 2026-12-02 09:00:00
updated: 2026-12-02 20:10:00
categories:
  - 框架实战
tags:
  - Spring Boot
  - Java
  - MyBatis
toc: true
---

Spring Boot 的好处是「零 XML」：一个 `application.yml` 把数据源、端口、日志全配完，`main` 方法一跑就是一个能对外服务的进程。但「简单」不等于「不用懂」——不理解自动配置的边界，报错时依然抓瞎。

<!-- more -->

## 一、版本与环境

| 项 | 要求 |
| --- | --- |
| JDK | **17 及以上**（Spring Boot 3 最低 17） |
| Maven | 3.8+ |
| Spring Boot | 3.4.x（当前主线） |
| 包名 | **jakarta.***（不再是 javax） |

这是从 Spring Boot 2 升上来最容易踩的雷：`javax.servlet.http.HttpServletRequest` 要全部换成 `jakarta.servlet.http.HttpServletRequest`。

## 二、生成骨架

方式一（推荐）：https://start.spring.io/

选 Maven、Java 17、Spring Boot 3.4.x，依赖勾 `Spring Web`、`MyBatis Framework`、`MySQL Driver`、`Lombok`。

方式二：IDEA → New Project → Spring Boot → 填 Group/Artifact，勾同样的依赖。

生成的目录：

```
demo/
├─ pom.xml
└─ src/main/
   ├─ java/com/demo/
   │  ├─ DemoApplication.java
   │  ├─ controller/
   │  ├─ service/
   │  ├─ mapper/
   │  └─ entity/
   └─ resources/
      ├─ application.yml
      └─ mapper/          ← 自己建
```

## 三、pom 关键部分

```xml
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>3.4.1</version>
  <relativePath/>
</parent>

<properties>
  <java.version>17</java.version>
</properties>

<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
  <dependency>
    <groupId>org.mybatis.spring.boot</groupId>
    <artifactId>mybatis-spring-boot-starter</artifactId>
    <version>3.0.4</version>
  </dependency>
  <dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
  </dependency>
  <dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <optional>true</optional>
  </dependency>
</dependencies>

<build>
  <plugins>
    <plugin>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-maven-plugin</artifactId>
      <configuration>
        <excludes>
          <exclude>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
          </exclude>
        </excludes>
      </configuration>
    </plugin>
  </plugins>
</build>
```

用 starter-parent 就不要自己写版本号，否则依赖版本冲突很难查。

## 四、application.yml

```yaml
server:
  port: 8080
  servlet:
    context-path: /api

spring:
  application:
    name: demo
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/demo?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false
    username: root
    password: ${DB_PASSWORD:123456}
    hikari:
      maximum-pool-size: 10
      minimum-idle: 2
      connection-timeout: 30000
  jackson:
    date-format: yyyy-MM-dd HH:mm:ss
    time-zone: Asia/Shanghai

mybatis:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.demo.entity
  configuration:
    map-underscore-to-camel-case: true

logging:
  level:
    com.demo: debug
```

两个细节：

- `${DB_PASSWORD:123456}` 表示读环境变量，没有就用默认值——**上线时密码不要写死在 yml 里**
- `context-path` 会影响所有接口前缀，前端联调时容易漏

## 五、启动类与 Mapper 扫描

```java
@SpringBootApplication
@MapperScan("com.demo.mapper")   // 也可以在每个 Mapper 接口上加 @Mapper
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

## 六、一个完整的读写例子

实体：

```java
@Data
public class User {
    private Integer id;
    private String userName;
    private String email;
}
```

Mapper：

```java
public interface UserMapper {
    User selectById(@Param("id") Integer id);
    int insert(User user);
}
```

`resources/mapper/UserMapper.xml`：

```xml
<mapper namespace="com.demo.mapper.UserMapper">
  <select id="selectById" resultType="com.demo.entity.User">
    SELECT id, user_name, email FROM t_user WHERE id = #{id}
  </select>
  <insert id="insert" useGeneratedKeys="true" keyProperty="id">
    INSERT INTO t_user (user_name, email) VALUES (#{userName}, #{email})
  </insert>
</mapper>
```

Service（事务写在 service 层）：

```java
@Service
public class UserService {
    private final UserMapper userMapper;

    public UserService(UserMapper userMapper) {   // 构造注入，比 @Autowired 好处多
        this.userMapper = userMapper;
    }

    public User get(Integer id) {
        return userMapper.selectById(id);
    }

    @Transactional(rollbackFor = Exception.class)
    public void save(User user) {
        userMapper.insert(user);
    }
}
```

Controller：

```java
@RestController
@RequestMapping("/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public User get(@PathVariable Integer id) {
        return userService.get(id);
    }

    @PostMapping
    public String save(@RequestBody User user) {
        userService.save(user);
        return "ok";
    }
}
```

`@RestController` = `@Controller` + `@ResponseBody`，返回对象自动转 JSON。

## 七、多环境配置

`application.yml` 只放公共配置，环境差异拆文件：

```
application-dev.yml
application-prod.yml
```

```yaml
# application.yml
spring:
  profiles:
    active: dev
```

启动时用命令行指定覆盖：

```bash
java -jar demo.jar --spring.profiles.active=prod
```

优先级：命令行 > 环境变量 > `application-{profile}.yml` > `application.yml`。

## 八、打包与运行

```bash
mvn clean package -DskipTests
java -jar target/demo-0.0.1-SNAPSHOT.jar
```

**Spring Boot 自带 Tomcat**，不需要外部容器，`java -jar` 直接起。

想在 Linux 后台常驻：

```bash
nohup java -jar demo.jar --spring.profiles.active=prod > app.log 2>&1 &
```

真要长期跑，交给 systemd 或 Docker，别裸 `nohup`。

## 九、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 启动报 `Failed to configure a DataSource` | 没配 url 或驱动缺失 | 检查 `spring.datasource.*`，确认 mysql-connector 在依赖里 |
| `Invalid bound statement (not found)` | XML 路径不对 | `mapper-locations: classpath:mapper/*.xml`，且 target/classes 里确实有 |
| 接口 404 | context-path 重复或包不在扫描范围内 | 启动类要放在所有业务包的父级 |
| 中文返回乱码 | 编码没统一 | yml 加 `server.servlet.encoding.charset=UTF-8`，force=true |
| `jakarta` 与 `javax` 混用报错 | 引了旧版依赖 | 排除旧的 `javax.servlet-api`，统一 Spring Boot 3 |
| 循环依赖启动失败 | 两个 bean 互相构造注入 | Spring Boot 2.6+ 默认禁止，改成 `@Lazy` 或调整结构 |
| Lombok 编译不生效 | 注解处理器没开 | IDEA 开 Enable annotation processing；打包用 spring-boot-maven-plugin 已排除 |

## 十、从 SSM 迁过来要做什么

1. `web.xml` → 删掉，换成 `@SpringBootApplication`
2. 两个 spring xml → 换成 `application.yml` + 自动配置
3. `javax.servlet` → `jakarta.servlet`（Spring Boot 3）
4. `<mvc:resources>` → `WebMvcConfigurer.addResourceHandlers`
5. war 包 → 可执行 jar，交给 `java -jar`

原来 SSM 里配的每一项，都能在 `spring.*` 下找到对应开关；想确认某个自动配置到底做了什么，直接看对应 `XxxAutoConfiguration` 类的源码，比看文档快。
