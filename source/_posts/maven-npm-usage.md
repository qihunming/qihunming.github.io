---
title: Maven 与 npm 使用教程：打包、脚本与产物管理
date: 2026-12-03 14:00:00
updated: 2026-12-03 14:00:00
categories:
  - 技术笔记
tags:
  - 全栈手册
  - Maven
  - npm
toc: true
---

Maven 和 npm 的命令不多，但每次构建都在用。搞清楚生命周期和产物去哪，比背参数有用。

<!-- more -->

## 一、Maven 生命周期

| 阶段 | 做什么 | 常用场景 |
| --- | --- | --- |
| `clean` | 删 target | 换分支后重编 |
| `compile` | 编译主代码 | 快速查语法 |
| `test` | 跑单元测试 | 提交前 |
| `package` | 打成 war | 本地部署 |
| `install` | 装进本地仓库 | 多模块依赖 |
| `deploy` | 推到私服 | 发版 |

日常组合：

```bash
mvn clean package -DskipTests
```

`-DskipTests` 只跳过执行，仍会编译测试代码；想连编译一起跳，用 `-Dmaven.test.skip=true`。

## 二、依赖排查

```bash
mvn dependency:tree
mvn dependency:tree -Dincludes=org.springframework
```

冲突时看同一坐标出现几个版本，用 `<exclusions>` 排掉旧的那个，别靠调换顺序碰运气。

## 三、打包与检查

```bash
mvn clean package
```

产物是 `target/admin.war`。部署前确认三样都在：

- `WEB-INF/web.xml`
- `WEB-INF/classes` 下有编译后的 class 与配置文件
- `WEB-INF/lib` 里有依赖 jar，且没有 `servlet-api`

`servlet-api` 混进来，Tomcat 启动就会类冲突。

## 四、npm 脚本

`package.json` 里常见的三条：

```json
"scripts": {
  "serve": "vue-cli-service serve",
  "build": "vue-cli-service build",
  "lint": "vue-cli-service lint"
}
```

`npm run build` 产出 `dist`，`publicPath` 要是 `/admin/`，否则部署后资源全 404。

## 五、产物管理

| 产物 | 是否入库 | 说明 |
| --- | --- | --- |
| `target/` | 不入库 | 构建生成，随时可删 |
| `dist/` | 不入库 | 由 CI 或本地构建 |
| `node_modules/` | 不入库 | 体积大，按 lock 还原 |

版本号写在 `pom.xml` 与 `package.json`，不要靠文件名区分，例如 `admin-1.2.0.war`。

## 六、常见失败

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 依赖下载一半失败 | 网络或镜像 | 重试，确认 settings.xml |
| `BUILD FAILURE` 编译错误 | 版本或语法 | 看第一个报错行 |
| npm 装包冲突 | lock 文件不一致 | 删 `node_modules` 重装 |
| build 内存溢出 | 大项目 | `NODE_OPTIONS=--max-old-space-size=4096` |

## 七、小结

构建通了，部署看 [Tomcat 9 使用](/2026/12/03/tomcat9-usage/)。
