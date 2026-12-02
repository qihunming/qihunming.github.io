---
title: Git 安装教程：Windows 上那几个决定后面会不会踩坑的选项
date: 2026-12-03 19:00:00
updated: 2026-12-03 19:00:00
categories:
  - 环境搭建
tags:
  - Git
  - 版本控制
  - 全栈手册
toc: true
---

Git 的安装包一路点下一步也能装上，但换行符、默认分支、凭证管理这几个选项选错，后面提交代码时会出现“整个文件都变了”“每次都要输密码”这类莫名其妙的麻烦。

<!-- more -->

## 一、下载

官网：https://git-scm.com/download/win ，下载 64 位 Standalone Installer。也可以用一条命令：

```bash
winget install --id Git.Git -e
```

装完在任意目录右键能看到 “Git Bash Here”，说明装好了。

## 二、安装选项

| 步骤 | 选项 | 怎么选 |
| --- | --- | --- |
| 组件 | 默认勾选即可 | 保留 Git Bash 与 Windows 资源管理器集成 |
| 默认编辑器 | VS Code / Notepad++ | 别选 Vim，不熟会卡在提交信息界面 |
| PATH | Git from the command line and also from 3rd-party software | 让 CMD、PowerShell 都能用 git |
| HTTPS 传输 | Use the OpenSSL library | 默认，兼容性最好 |
| 换行符 | Checkout Windows-style, commit Unix-style | Windows 标准做法 |
| 终端 | MinTTY | 默认 |
| 凭证 | Git Credential Manager | 必须勾，省去反复输密码 |
| 额外选项 | Enable file system caching | 勾上，大仓库快很多 |

## 三、验证

```bash
git --version
git config --global --list
```

版本号能出来即可。第二条此时可能为空，正常。

## 四、首次配置

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
git config --global core.autocrlf true
git config --global core.quotepath false
git config --global init.defaultBranch main
```

`core.quotepath false` 让中文文件名正常显示，否则会变成一串 `\344\275...`。`init.defaultBranch` 只影响新建仓库；公司老项目仍用 `master`，不要强行改。

## 五、SSH 密钥

```bash
ssh-keygen -t ed25519 -C "你的邮箱"
```

一路回车，默认生成在 `C:\Users\你\.ssh\id_ed25519`。把 `id_ed25519.pub` 的内容贴到 GitHub 的 Settings → SSH and GPG keys。

验证：

```bash
ssh -T git@github.com
```

第一次会问是否信任主机，输 `yes`。看到 “You've successfully authenticated” 就成了。

## 六、HTTPS 还是 SSH

| 方式 | 优点 | 缺点 |
| --- | --- | --- |
| HTTPS | 走 443，公司网络友好 | 依赖凭证管理器 |
| SSH | 不用管 token | 22 端口有时被封 |

两个都配着不冲突，按网络环境切换。

## 七、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `git` 不是内部命令 | PATH 没加 | 重装选第三方命令行选项 |
| 提交时中文乱码 | quotepath 没关 | 设为 false |
| 每次都要密码 | 没装凭证管理器 | 重装勾选 GCM |
| `Permission denied (publickey)` | 密钥没加到平台 | 重新贴公钥 |

## 八、下一步

装完看 [Git 使用教程](/2026/12/03/git-usage/)，想了解它和 SVN 的区别看 [对比篇](/2026/12/03/git-vs-svn/)。
