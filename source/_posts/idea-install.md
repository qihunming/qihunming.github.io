---
title: IntelliJ IDEA 安装与调优（社区版够用吗）
date: 2026-11-26 09:30:00
updated: 2026-12-02 20:00:00
categories:
  - 环境搭建
tags:
  - IDEA
  - 工具
  - Windows
toc: true
---

IDEA 有两个版本：免费的 Community（社区版）和收费的 Ultimate（旗舰版）。做纯 Java / Maven 后端，社区版能干 90% 的活；一旦要写 Spring、JavaWeb、前端框架，旗舰版才认那些框架配置。

<!-- more -->

## 一、版本对比

| 能力 | Community（免费） | Ultimate（收费） |
| --- | --- | --- |
| Java SE / Maven / Gradle | ✅ | ✅ |
| 数据库工具（Database） | ❌ | ✅ |
| Spring / Spring Boot 支持 | ❌（能写，但没有 bean 跳转、配置校验） | ✅ |
| JavaWeb / Servlet / Tomcat 集成 | ❌ | ✅ |
| HTTP Client | ✅（基础） | ✅ |
| 前端（JS/TS/Vue/React） | ❌ | ✅ |

学生和教师可以申请免费教育授权：https://www.jetbrains.com/community/education/

下载：https://www.jetbrains.com/idea/download/ （页面会同时给出两个版本）

## 二、安装

1. 选择安装路径，建议纯英文路径，例如 `D:\DevTools\IntelliJ IDEA`
2. 勾选项建议：

| 选项 | 建议 |
| --- | --- |
| Create Desktop Shortcut | ✅ |
| Update PATH variable | ✅（命令行能用 `idea .` 打开项目） |
| Update context menu | ✅（右键「Open Folder as Project」） |
| .java 关联 | 按需 |

安装程序会问是否导入旧配置，第一次装选「Do not import settings」。

## 三、首次配置（装的这几个地方最影响体验）

打开 `Settings`（`Ctrl + Alt + S`）：

### 1. 编码

`Editor → File Encodings`：三处全部设 `UTF-8`，并把 `Transparent native-to-ascii conversion` 勾上（处理 `.properties` 中文）。

### 2. Maven

`Build, Execution, Deployment → Build Tools → Maven`：

| 项 | 值 |
| --- | --- |
| Maven home path | 用 IDEA 自带（Bundled）或自己装的 |
| User settings file | `C:\Users\你的用户名\.m2\settings.xml` |
| Local repository | `D:\DevTools\maven-repo`（别放 C 盘默认位置，容易爆盘） |

国内建议在 `settings.xml` 里配阿里云镜像：

```xml
<mirror>
  <id>aliyunmaven</id>
  <mirrorOf>*</mirrorOf>
  <name>阿里云公共仓库</name>
  <url>https://maven.aliyun.com/repository/public</url>
</mirror>
```

### 3. JDK

`Project Structure → SDKs` 添加 `JAVA_HOME` 那个目录；每个项目在 `Project → SDK` 里选版本（17 / 21）。

### 4. 内存

默认堆可能只有 2G，大项目会卡。改 `Help → Change Memory Settings`，给它 2048～4096 MB。

## 四、常用快捷键（Windows 键位）

| 操作 | 快捷键 |
| --- | --- |
| 全局搜索类/文件/符号 | 双击 `Shift` |
| 查找文件 | `Ctrl + Shift + N` |
| 查找文本 | `Ctrl + Shift + F` |
| 格式化代码 | `Ctrl + Alt + L` |
| 生成代码（getter/setter/构造） | `Alt + Insert` |
| 重命名（全项目联动） | `Shift + F6` |
| 查看实现 / 继承 | `Ctrl + Alt + B` |
| 回到上次位置 | `Ctrl + Alt + ←` |
| 提取变量/方法 | `Ctrl + Alt + V` / `Ctrl + Alt + M` |
| 运行当前类 | `Ctrl + Shift + F10` |

## 五、三个实用设置

1. **自动导包**：`Editor → General → Auto Import`，勾 `Add unambiguous imports on the fly` 和 `Optimize imports on the fly`。
2. **保存时格式化**：`Tools → Actions on Save`，勾 `Reformat code`、`Optimize imports`。
3. **关闭拼写检查**：`Editor → Inspections → Spelling → Typo` 取消，省得满屏绿波浪线。

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 控制台中文乱码 | 文件编码不是 UTF-8 | 统一 File Encodings + 编译参数 `-Dfile.encoding=UTF-8` |
| Maven 依赖下载卡住 | 没配国内镜像 | 配阿里云 mirror |
| `Cannot resolve symbol` 但代码没错 | 索引没建好 / 依赖没下 | `File → Invalidate Caches` 后重启，再 `Reload All Maven Projects` |
| 启动报 `port 8080 already in use` | 上一次进程没退 | 任务管理器结束 java.exe，或改端口 |
| 社区版找不到 Database 面板 | 版本差异 | 用 DBeaver / Navicat 代替 |

## 七、下一步

IDEA 配好，接着装数据库客户端（[Navicat](/tags/Navicat/)）和 JDK（[JDK 安装](/tags/JDK/)），一个能写能调的环境就齐了。
