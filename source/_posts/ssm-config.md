---
title: SSM 项目配置全流程（Spring + SpringMVC + MyBatis）
date: 2026-11-30 10:00:00
updated: 2026-12-02 20:10:00
categories:
  - 框架实战
tags:
  - SSM
  - Spring
  - MyBatis
  - Maven
toc: true
---

SSM 现在不流行了，但老项目、外包、面试题里到处都是它。搭一次完整的 SSM，你会把「容器怎么加载 Spring」「Spring 怎么找到 Mapper」「事务为什么没生效」这些底层链路彻底搞明白——这些在 Spring Boot 里都被自动配置藏起来了。

<!-- more -->

## 一、版本对齐（先定这张表，能省两天）

| 组件 | 版本 | 说明 |
| --- | --- | --- |
| JDK | 17（或 8） | 推荐 17，注意 `javax` 包别和 Spring 6 混用 |
| Spring | 5.3.39 | 5.x 是 `javax.servlet`，配 Tomcat 9 |
| MyBatis | 3.5.19 | — |
| mybatis-spring | 2.1.2 | 版本要和 Spring 5.x 匹配 |
| MySQL 驱动 | mysql-connector-j 8.4.0 | 8.x 驱动类名是 `com.mysql.cj.jdbc.Driver` |
| Servlet API | 4.0.1（provided） | 由 Tomcat 提供，不要打进 war |
| Tomcat | 9.0.x | **不要用 10/11**，包名已换 `jakarta` |

## 二、建工程

IDEA → New Project → Maven → 勾选 `Create from archetype` → 选 `org.apache.maven.archetypes:maven-archetype-webapp`。

生成的结构：

```
ssm-demo/
├─ pom.xml
└─ src/main/
   ├─ java/            ← 自己建，放 java 代码
   ├─ resources/       ← 自己建，放配置和 mapper xml
   └─ webapp/
      ├─ WEB-INF/
      │  ├─ web.xml
      │  └─ views/     ← jsp 放这里
      └─ index.jsp
```

`src/main/java` 和 `src/main/resources` archetype 不会生成，手动建并在 IDEA 里标记为 Sources / Resources。

## 三、pom.xml

```xml
<properties>
  <spring.version>5.3.39</spring.version>
  <mybatis.version>3.5.19</mybatis.version>
  <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  <maven.compiler.source>17</maven.compiler.source>
  <maven.compiler.target>17</maven.compiler.target>
</properties>

<dependencies>
  <!-- Spring 全家桶 -->
  <dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-context</artifactId>
    <version>${spring.version}</version>
  </dependency>
  <dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-webmvc</artifactId>
    <version>${spring.version}</version>
  </dependency>
  <dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-jdbc</artifactId>
    <version>${spring.version}</version>
  </dependency>

  <!-- MyBatis -->
  <dependency>
    <groupId>org.mybatis</groupId>
    <artifactId>mybatis</artifactId>
    <version>${mybatis.version}</version>
  </dependency>
  <dependency>
    <groupId>org.mybatis</groupId>
    <artifactId>mybatis-spring</artifactId>
    <version>2.1.2</version>
  </dependency>

  <!-- 数据库 -->
  <dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <version>8.4.0</version>
  </dependency>
  <dependency>
    <groupId>com.alibaba</groupId>
    <artifactId>druid</artifactId>
    <version>1.2.23</version>
  </dependency>

  <!-- servlet / jsp，由容器提供，必须 provided -->
  <dependency>
    <groupId>javax.servlet</groupId>
    <artifactId>javax.servlet-api</artifactId>
    <version>4.0.1</version>
    <scope>provided</scope>
  </dependency>
  <dependency>
    <groupId>javax.servlet.jsp</groupId>
    <artifactId>javax.servlet.jsp-api</artifactId>
    <version>2.3.3</version>
    <scope>provided</scope>
  </dependency>

  <!-- JSON 与日志 -->
  <dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
    <version>2.17.2</version>
  </dependency>
  <dependency>
    <groupId>ch.qos.logback</groupId>
    <artifactId>logback-classic</artifactId>
    <version>1.3.14</version>
  </dependency>
</dependencies>

<build>
  <finalName>ssm-demo</finalName>
  <plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-war-plugin</artifactId>
      <version>3.4.0</version>
      <configuration>
        <failOnMissingWebXml>false</failOnMissingWebXml>
      </configuration>
    </plugin>
  </plugins>
</build>
```

`servlet-api` 一定要 `provided`，否则打包进 `WEB-INF/lib` 会和 Tomcat 自带的冲突，启动就报 `ClassCastException` / `NoSuchMethod` 这类诡异错误。

## 四、web.xml：把 Spring 挂到容器上

```xml
<web-app xmlns="http://xmlns.jcp.org/xml/ns/javaee"
         version="3.1">

  <!-- 1. Spring 根容器 -->
  <context-param>
    <param-name>contextConfigLocation</param-name>
    <param-value>classpath:spring-context.xml</param-value>
  </context-param>
  <listener>
    <listener-class>org.springframework.web.context.ContextLoaderListener</listener-class>
  </listener>

  <!-- 2. 编码过滤器，必须排在其他 filter 之前 -->
  <filter>
    <filter-name>encodingFilter</filter-name>
    <filter-class>org.springframework.web.filter.CharacterEncodingFilter</filter-class>
    <init-param>
      <param-name>encoding</param-name>
      <param-value>UTF-8</param-value>
    </init-param>
    <init-param>
      <param-name>forceEncoding</param-name>
      <param-value>true</param-value>
    </init-param>
  </filter>
  <filter-mapping>
    <filter-name>encodingFilter</filter-name>
    <url-pattern>/*</url-pattern>
  </filter-mapping>

  <!-- 3. DispatcherServlet -->
  <servlet>
    <servlet-name>dispatcher</servlet-name>
    <servlet-class>org.springframework.web.servlet.DispatcherServlet</servlet-class>
    <init-param>
      <param-name>contextConfigLocation</param-name>
      <param-value>classpath:spring-mvc.xml</param-value>
    </init-param>
    <load-on-startup>1</load-on-startup>
  </servlet>
  <servlet-mapping>
    <servlet-name>dispatcher</servlet-name>
    <url-pattern>/</url-pattern>
  </servlet-mapping>

  <welcome-file-list>
    <welcome-file>index.jsp</welcome-file>
  </welcome-file-list>
</web-app>
```

两个容易搞混的 `contextConfigLocation`：

- `ContextLoaderListener` 那个 → 业务层配置（数据源、事务、Mapper）
- `DispatcherServlet` 那个 → 只放 Controller、视图解析器

## 五、spring-context.xml（service + dao）

```xml
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:context="http://www.springframework.org/schema/context"
       xmlns:tx="http://www.springframework.org/schema/tx"
       xsi:schemaLocation="
         http://www.springframework.org/schema/beans https://www.springframework.org/schema/beans/spring-beans.xsd
         http://www.springframework.org/schema/context https://www.springframework.org/schema/context/spring-context.xsd
         http://www.springframework.org/schema/tx https://www.springframework.org/schema/tx/spring-tx.xsd">

  <!-- 只扫 service，controller 交给 mvc 容器 -->
  <context:component-scan base-package="com.demo.service"/>

  <!-- 数据源 -->
  <bean id="dataSource" class="com.alibaba.druid.pool.DruidDataSource" init-method="init" destroy-method="close">
    <property name="url" value="jdbc:mysql://localhost:3306/demo?useUnicode=true&amp;characterEncoding=utf8&amp;serverTimezone=Asia/Shanghai&amp;useSSL=false"/>
    <property name="username" value="root"/>
    <property name="password" value="你的密码"/>
    <property name="initialSize" value="2"/>
    <property name="maxActive" value="10"/>
  </bean>

  <!-- SqlSessionFactory -->
  <bean id="sqlSessionFactory" class="org.mybatis.spring.SqlSessionFactoryBean">
    <property name="dataSource" ref="dataSource"/>
    <property name="configLocation" value="classpath:mybatis-config.xml"/>
    <property name="mapperLocations" value="classpath*:mapper/*.xml"/>
  </bean>

  <!-- 扫描 Mapper 接口，生成代理对象 -->
  <bean class="org.mybatis.spring.mapper.MapperScannerConfigurer">
    <property name="basePackage" value="com.demo.dao"/>
    <property name="sqlSessionFactoryBeanName" value="sqlSessionFactory"/>
  </bean>

  <!-- 事务管理器 -->
  <bean id="transactionManager" class="org.springframework.jdbc.datasource.DataSourceTransactionManager">
    <property name="dataSource" ref="dataSource"/>
  </bean>
  <tx:annotation-driven transaction-manager="transactionManager"/>
</beans>
```

`MapperScannerConfigurer` 用 `sqlSessionFactoryBeanName`（字符串）而不是 `sqlSessionFactory`（引用），否则会出现数据源提前初始化的循环依赖警告。

## 六、spring-mvc.xml

```xml
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:context="http://www.springframework.org/schema/context"
       xmlns:mvc="http://www.springframework.org/schema/mvc"
       xsi:schemaLocation="
         http://www.springframework.org/schema/beans https://www.springframework.org/schema/beans/spring-beans.xsd
         http://www.springframework.org/schema/context https://www.springframework.org/schema/context/spring-context.xsd
         http://www.springframework.org/schema/mvc https://www.springframework.org/schema/mvc/spring-mvc.xsd">

  <!-- 只扫 controller -->
  <context:component-scan base-package="com.demo.controller"/>

  <!-- 注解驱动：JSON 转换、参数绑定都靠它 -->
  <mvc:annotation-driven/>

  <!-- 静态资源放行 -->
  <mvc:resources mapping="/static/**" location="/static/"/>
  <mvc:default-servlet-handler/>

  <!-- 视图解析器 -->
  <bean class="org.springframework.web.servlet.view.InternalResourceViewResolver">
    <property name="prefix" value="/WEB-INF/views/"/>
    <property name="suffix" value=".jsp"/>
  </bean>
</beans>
```

`<mvc:default-servlet-handler/>` 必须在 DispatcherServlet 映射 `/` 的前提下加，否则 CSS/JS/图片全 404。

## 七、mybatis-config.xml

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE configuration PUBLIC "-//mybatis.org//DTD Config 3.0//EN"
  "https://mybatis.org/dtd/mybatis-3-config.dtd">
<configuration>
  <settings>
    <!-- 开启驼峰命名：数据库 user_name → 实体 userName -->
    <setting name="mapUnderscoreToCamelCase" value="true"/>
    <setting name="logImpl" value="SLF4J"/>
  </settings>
</configuration>
```

数据源已经在 Spring 里配了，这里**不要再写 `<environments>`**。

## 八、三层代码

实体：

```java
public class User {
    private Integer id;
    private String userName;
    private String email;
    // getter / setter
}
```

Mapper 接口（`com.demo.dao.UserMapper`）：

```java
public interface UserMapper {
    User selectById(Integer id);
    int insert(User user);
}
```

`resources/mapper/UserMapper.xml`：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN"
  "https://mybatis.org/dtd/mybatis-3-mapper.dtd">
<mapper namespace="com.demo.dao.UserMapper">
  <select id="selectById" resultType="com.demo.entity.User">
    SELECT id, user_name, email FROM t_user WHERE id = #{id}
  </select>

  <insert id="insert" parameterType="com.demo.entity.User" useGeneratedKeys="true" keyProperty="id">
    INSERT INTO t_user (user_name, email) VALUES (#{userName}, #{email})
  </insert>
</mapper>
```

Service：

```java
@Service
public class UserService {
    @Autowired
    private UserMapper userMapper;

    @Transactional(rollbackFor = Exception.class)
    public void register(User user) {
        userMapper.insert(user);
    }
}
```

Controller：

```java
@Controller
@RequestMapping("/user")
public class UserController {
    @Autowired
    private UserService userService;

    @GetMapping("/{id}")
    public String detail(@PathVariable Integer id, Model model) {
        model.addAttribute("user", userService.get(id));
        return "user/detail";   // → /WEB-INF/views/user/detail.jsp
    }
}
```

## 九、部署到 Tomcat

```bash
mvn clean package -DskipTests
```

把 `target/ssm-demo.war` 拷到 `tomcat9/webapps/`，启动 Tomcat，访问：

```
http://localhost:8080/ssm-demo/user/1
```

## 十、SSM 阶段最常见的 8 个报错

| 报错 / 现象 | 原因 | 处理 |
| --- | --- | --- |
| `NoSuchBeanDefinitionException: UserMapper` | Mapper 没被扫到 | 检查 `MapperScannerConfigurer` 的包名，接口和 XML 的 namespace 要一致 |
| `Invalid bound statement (not found)` | XML 没被加载 | `mapperLocations` 写 `classpath*:mapper/*.xml`，注意 `classpath*` 的星号 |
| 查出来字段全是 null | 下划线与驼峰没映射 | `mapUnderscoreToCamelCase=true` |
| 中文乱码 | 过滤器没生效 | `CharacterEncodingFilter` 的 mapping 要覆盖 `/*`，且顺序最前 |
| 事务不回滚 | 没走代理 / 异常被吞 | 加 `@Transactional(rollbackFor=Exception.class)`，方法必须是 public，同类内部调用不走代理 |
| 静态资源 404 | 被 DispatcherServlet 拦了 | 加 `<mvc:resources>` 和 `<mvc:default-servlet-handler/>` |
| `javax.servlet` 找不到 | Tomcat 10+ | 换 Tomcat 9，或整体迁 `jakarta` |
| 启动报循环依赖 / 数据源提前初始化 | MapperScanner 用了 ref | 改用 `sqlSessionFactoryBeanName` |

## 十一、这套配置的价值

搭完这一遍，再去看 Spring Boot 的 `DataSourceAutoConfiguration`、`MybatisAutoConfiguration`，你会发现它只是把上面这些 XML 换成了注解和条件装配。知道底层在做什么，出问题时才不至于只会「重启试试」。
