---
title: SVN 使用教程：检出、提交、分支与冲突处理
date: 2026-12-03 20:30:00
updated: 2026-12-03 20:30:00
categories:
  - 技术笔记
tags:
  - SVN
  - 版本控制
  - 全栈手册
toc: true
---

SVN 的操作围绕一个中央仓库：检出一次，之后 update 拿别人的改动，commit 把自己的改动送上去。没有本地提交，所以每次提交都是直接进服务器。

<!-- more -->

## 一、检出

```bash
svn checkout https://svn.example.com/svn/demo/trunk demo
svn info
```

`checkout` 只需要做一次，之后就在这个目录里工作。

## 二、日常四步

```bash
svn update                 # 先拉最新
svn status                 # 看自己改了什么
svn add 新文件              # 新增文件要显式 add
svn commit -m "修复登录超时"
```

顺序很重要：先 update 再 commit，否则容易撞冲突。

`svn status` 的标记：

| 标记 | 含义 |
| --- | --- |
| `M` | 修改 |
| `A` | 待添加 |
| `D` | 待删除 |
| `?` | 未纳入版本控制 |
| `C` | 冲突 |

## 三、撤销与清理

```bash
svn revert 文件名           # 撤销本地修改
svn revert -R .            # 撤销整个目录（慎用）
svn cleanup                # 解锁被中断的操作
```

`cleanup` 是 SVN 特有的，操作中断后工作副本被锁，跑一次就好。

## 四、日志与差异

```bash
svn log -l 10
svn diff
svn diff -r 100:120
svn blame 文件名
```

`-r` 后面是版本号，SVN 的版本号是全局递增的整数，提交一次加一。

## 五、分支与标签

SVN 的分支本质是复制目录，很便宜：

```bash
svn copy https://svn.example.com/svn/demo/trunk \
         https://svn.example.com/svn/demo/branches/feature-login \
         -m "创建登录功能分支"
```

切到分支：

```bash
svn switch https://svn.example.com/svn/demo/branches/feature-login
```

合并回主干：

```bash
svn switch https://svn.example.com/svn/demo/trunk
svn merge ^/branches/feature-login
svn commit -m "合并登录分支"
```

`^/` 是仓库根路径的简写。合并前先 update，合并后先 `svn status` 看结果再提交。

标签同理，只是复制到 `tags/` 下，不再改动。

## 六、冲突处理

`svn update` 报冲突时，文件里会出现 `<<<<<<<`、`=======`、`>>>>>>>` 三段。处理流程：

1. 手动改成最终内容；
2. 删除冲突标记；
3. `svn resolve --accept working 文件名`；
4. `svn commit`。

不要直接删掉带冲突标记的文件，那不叫解决。

## 七、文件锁

二进制文件（PSD、Excel、视频）没法合并，提交前先锁：

```bash
svn lock 设计稿.psd -m "正在修改"
svn unlock 设计稿.psd
```

锁是 SVN 相对 Git 的一个实用能力，策划、美术团队常用。

## 八、忽略文件

```bash
svn propset svn:ignore "target
node_modules" .
svn commit -m "添加忽略规则"
```

`svn:ignore` 是按目录设置的属性，不是全局文件。

## 九、常见场景

| 场景 | 做法 |
| --- | --- |
| 提交前发现漏了文件 | 先 `svn add` 再提交 |
| 想回到某次提交的版本 | `svn update -r 版本号` |
| 改错了已提交的内容 | 反向合并该版本，再提交 |
| 工作副本被锁 | `svn cleanup` |

## 十、小结

SVN 的模型简单，命令也少，难的是“先 update 再 commit”这个习惯。和 Git 的差异见 [对比篇](/2026/12/03/git-vs-svn/)。
