---
title: SVN 安装教程：TortoiseSVN、命令行与本地仓库
date: 2026-12-03 20:00:00
updated: 2026-12-03 20:00:00
categories:
  - 环境搭建
tags:
  - SVN
  - 版本控制
  - Windows
toc: true
---

SVN 是集中式版本控制，所有历史都在一台服务器上，客户端只是工作副本。Windows 上装它主要就两样：TortoiseSVN 图形客户端，和可选的 VisualSVN Server 本地仓库。

<!-- more -->

## 一、装客户端 TortoiseSVN

下载：https://tortoisesvn.net/downloads.html ，选 64 位。

安装时有一个选项容易漏：**command line client tools**。默认是 “Will be installed on local hard drive” 之外的选项，如果不装，命令行里就没有 `svn` 命令，脚本和 IDE 都可能调不到。

| 选项 | 建议 |
| --- | --- |
| Command line client tools | 必须选安装 |
| 图标覆盖 | 默认，资源管理器显示绿勾红叹号 |
| 语言包 | 需要中文再装 |
| 安装目录 | 默认即可 |

装完要重启资源管理器，图标覆盖才会出现。

## 二、验证

```bash
svn --version
svn --help
```

能看到版本号与可用子命令即可。

## 三、本地仓库（可选）

只想在本机练手，可以装 VisualSVN Server：https://www.visualsvn.com/server/download/ 。装完用它建一个仓库，得到形如：

```
https://localhost:8443/svn/demo
```

标准目录结构：

```
demo/
├─ trunk/      主线开发
├─ branches/   分支
└─ tags/       发布标签
```

团队里通常是管理员建好，开发只拿 URL 检出，不需要自己装服务端。

## 四、客户端设置

TortoiseSVN → Settings：

- General：语言选中文（装了语言包后）
- Icon Overlaps：确认没有被 OneDrive 之类占满
- Dialogs：勾选 “Use abbreviated file sizes” 之类按习惯
- Saved Data：认证数据可清除，换账号时用

## 五、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 命令行没有 svn | 安装时没勾 CLI | 重新安装并勾选 |
| 图标不显示 | 资源管理器没重启 | 重启 explorer.exe |
| 连不上仓库 | 地址或端口错 | 浏览器先打开仓库地址 |
| 提交要反复认证 | 认证缓存失效 | 清除 Saved Data 重登 |

## 六、下一步

装好客户端看 [SVN 使用教程](/2026/12/03/svn-usage/)，选型对比看 [Git 与 SVN 的区别](/2026/12/03/git-vs-svn/)。
