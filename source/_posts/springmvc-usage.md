---
title: Spring MVC 5.2.18 使用教程：XML + 注解写接口
date: 2026-12-03 14:30:00
updated: 2026-12-03 14:30:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - Spring
  - JavaWeb
toc: true
---

这套项目不用 Spring Boot，Controller、映射、拦截器都靠注解加少量 XML。写法和 Boot 大同小异，区别在容器和包名。

<!-- more -->

## 一、控制器

```java
@Controller
@RequestMapping("/user")
public class UserController {

    @GetMapping("/list")
    public String list(Model model) {
        model.addAttribute("users", userService.list());
        return "user/list";
    }
}
```

返回字符串默认当视图名，配合 `InternalResourceViewResolver` 找 JSP。要直接出 JSON，用 `@RestController` 或方法上加 `@ResponseBody`。

## 二、接收参数

| 场景 | 写法 |
| --- | --- |
| 查询串 | `@RequestParam String name` |
| 路径变量 | `@PathVariable Long id` |
| JSON 体 | `@RequestBody User user` |
| 表单对象 | 直接写 `User user` |

参数名和前端不一致时，`@RequestParam(name = "user_name")` 显式绑定，别指望编译参数保留。

## 三、返回 JSON

```java
@RestController
@RequestMapping("/api/user")
public class UserApiController {

    @GetMapping("/{id}")
    public Result<User> get(@PathVariable Long id) {
        return Result.ok(userService.getById(id));
    }
}
```

要有 `jackson-databind`，否则 406。

## 四、拦截器做登录校验

```java
public class LoginInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse resp, Object handler)
            throws Exception {
        String token = req.getHeader("Authorization");
        if (!sessionService.isValid(token)) {
            resp.setStatus(401);
            return false;
        }
        return true;
    }
}
```

注册：

```xml
<mvc:interceptors>
  <mvc:interceptor>
    <mvc:mapping path="/**"/>
    <mvc:exclude-mapping path="/login"/>
    <bean class="com.example.admin.interceptor.LoginInterceptor"/>
  </mvc:interceptor>
</mvc:interceptors>
```

## 五、统一异常

```java
@ControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(Exception.class)
    @ResponseBody
    public Result<Void> handle(Exception e) {
        log.error("未处理异常", e);
        return Result.fail("系统繁忙");
    }
}
```

异常统一出口，前端就不用逐个接口判断 500。

## 六、上下文是 /admin

页面和接口都在 `/admin` 下，写绝对路径 `/login` 会打到 8080 根路径。两种正确做法：

- 页面里用 `${pageContext.request.contextPath}/login`；
- 前端统一走 `/admin/api/...`，由代理或同源转发。

## 七、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 404 | 映射写 `/*` | 改 `/` |
| 406 | 缺 Jackson | 补依赖 |
| 中文乱码 | 无编码过滤器 | 配 `CharacterEncodingFilter` |
| 拦截器不生效 | 路径没匹配 | 检查 `mapping` 与 `exclude` |

## 八、小结

接口有了，数据层看 [MyBatis 3 使用](/2026/12/03/mybatis-usage/)。
