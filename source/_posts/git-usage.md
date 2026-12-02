---
title: Git 使用教程：从 add 到回退，日常命令一张表
date: 2026-12-03 19:30:00
updated: 2026-12-03 19:30:00
categories:
  - 技术笔记
tags:
  - Git
  - 版本控制
  - 全栈手册
toc: true
---

Git 的所有操作都绕不开三个区域：工作区、暂存区、本地仓库。搞清楚一次提交经过哪几步，后面那些 `reset`、`revert` 就不会用错。

<!-- more -->

## 一、三个区域

| 区域 | 存什么 | 对应命令 |
| --- | --- | --- |
| 工作区 | 你正在改的文件 | 直接编辑 |
| 暂存区 | 下次提交要包含的改动 | `git add` |
| 本地仓库 | 已经提交的历史 | `git commit` |

远程仓库只是另一个副本，`push` 是把本地提交送过去，`pull` 是拉回来并合并。

## 二、日常五步

```bash
git clone https://github.com/用户名/仓库.git
git status
git add 文件名            # 或 git add .
git commit -m "feat: 新增登录接口"
git push
```

`git status` 是最该多敲的命令，它会直接告诉你哪些文件改了、哪些已暂存、当前在哪个分支。

## 三、看历史与差异

```bash
git log --oneline --graph -20
git diff                 # 工作区 vs 暂存区
git diff --staged        # 暂存区 vs 上次提交
git show 提交号
```

提交号不用写全，前 7 位就够。

## 四、撤销的三种场景

| 想撤销什么 | 命令 | 影响 |
| --- | --- | --- |
| 工作区未暂存的修改 | `git restore 文件名` | 改动丢弃，不可恢复 |
| 已 add 但没 commit | `git restore --staged 文件名` | 退回未暂存，改动还在 |
| 已 commit 但没 push | `git reset --soft HEAD~1` | 撤销提交，改动保留 |
| 已 push 的提交 | `git revert 提交号` | 生成一条反向提交，安全 |

团队协作里已经推上去的提交不要用 `reset --hard` 强推，会影响别人。

## 五、分支

```bash
git switch -c feature/login
git switch master
git merge feature/login
git branch -d feature/login
```

合并出现冲突时，文件里会有 `<<<<<<<` 标记，手动改成最终内容，然后：

```bash
git add 冲突文件
git commit
```

`rebase` 能让历史更直，但只在自己的分支上用，别去 rebase 公共分支。

## 六、暂存与清理

```bash
git stash          # 临时收起改动
git stash pop      # 恢复
git clean -n       # 预览要删的未跟踪文件
git clean -fd      # 真删，慎用
```

改到一半要切分支时，`stash` 比提交一个“临时保存”干净得多。

## 七、标签与忽略

```bash
git tag v1.2.0
git push origin v1.2.0
```

`.gitignore` 里写：

```
target/
node_modules/
dist/
*.log
.idea/
```

已经提交过的文件再加进 `.gitignore` 不会生效，要先 `git rm --cached`。

## 八、常见场景

| 场景 | 做法 |
| --- | --- |
| 拉代码时本地有改动 | 先 `stash`，`pull` 后 `stash pop` |
| 提交信息写错且没 push | `git commit --amend` |
| 想看某行是谁改的 | `git blame 文件名` |
| 误删分支 | `git reflog` 找回提交号再建分支 |

## 九、提交信息

推荐 `类型: 说明` 的写法，类型用 `feat`、`fix`、`docs`、`style`、`refactor`、`test`、`chore`。一条提交只做一件事，回滚时才知道该回滚哪条。

## 十、小结

命令不用背全，记住“改了什么、想撤到哪一步”就能查出来。SVN 的用法见 [SVN 使用教程](/2026/12/03/svn-usage/)。
