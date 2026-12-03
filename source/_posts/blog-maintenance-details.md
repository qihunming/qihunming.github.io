---
title: 博客搭完之后，我会一直维护的 5 个细节
date: 2026-12-04 10:20:00
categories: 建站
tags:
  - Hexo
  - 维护
  - 图片压缩
  - 部署
toc: true
description: 博客上线只是开始，真正决定它三年后还能不能看的是五个小习惯：图片先压、表格控列、日志归位、Node 分版本、部署必验证。
---

搭博客那天很爽，三个月后回头看，真正让站点变难看的不是没写新文章，是一堆当初图省事留下的小毛病：原图直传、表格七列、日志乱飞、部署失败当成功。

这五个细节我现在每次发文都会过一遍，成本很低，收益是三年后站点还能正常打开。

<!-- more -->

## 一、图片先压再传，宽 760 封顶

**症状**：手机拍的照片 4MB 一张，传上去首页要加载七八秒，GitHub Pages 流量虽免费，但仓库会越来越肥。

**做法**：统一压到宽 760px、JPEG quality 84，单张控制在 100KB 以内。封面显示宽度 640，正文配图 320–420 就够，别按原图尺寸塞进去。

```python
from PIL import Image
im = Image.open(src).convert("RGB")
w, h = im.size
if w > 760:
    im = im.resize((760, int(h * 760 / w)), Image.LANCZOS)
im.save(dst, quality=84, optimize=True)
```

**检查**：发文前扫一眼 `source/images` 下新增文件的大小，超过 150KB 就重压。

## 二、表格最多 5 列，排名并进名称

**症状**：7 列的表格在 1280px 下会挤成竖排单字，读者得歪头看。

**做法**：超过 5 列就砍——把排名写成 `1. 帝炎` 并进名称列，把“备注、来源”合成一列，把单位写进表头（如“耗时（分钟）”）。宁可拆成两张表，也别硬塞。

**检查**：本地起服务截图看一眼，表格是否在容器内换行。截图脚本固定 1280 宽，跟大多数笔记本一致。

## 三、所有日志进 logs 目录

**症状**：`hexo server` 的输出、部署脚本的报错、Python 的 traceback 全糊在终端里，出问题想翻昨天的记录，没了。

**做法**：项目根建 `logs/`，服务输出重定向到 `logs/server.out.log` 和 `server.err.log`，脚本日志按 `deploy-YYYYMMDD.log` 命名。日志不进 git，但也不乱删，保留最近两周。

**检查**：`logs/` 在 `.gitignore` 里；每次排查先 `Get-Content logs/server.err.log -Tail 50`。

## 四、Node 分两个版本用

**症状**：系统 Node 20 跑 `hexo server` 直接 `ERR_REQUIRE_ESM` 崩掉，但 `hexo generate` 又是好的。第一次遇到会怀疑人生。

**做法**：构建用系统 Node 20（装依赖、generate 都正常），本地预览固定用 Node 22 的可执行文件起服务。两条命令分开写，别互相污染。

```powershell
# 构建
npx hexo clean; npx hexo generate

# 预览（指定 Node 22）
& "C:\...\node22\node.exe" "node_modules\hexo\bin\hexo" server -p 4000
```

**检查**：起服务后先请求一次首页，状态码 200 再打开浏览器。

## 五、部署必须验证，失败要能重试

**症状**：`hexo deploy` 显示成功，线上还是旧页面；或者卡在 `Failed to connect to github.com:443` 十几分钟。

**做法**：部署完必须做两件事——确认远端 master 的 commit 变了，访问新文章 URL 拿到 200。推送失败就退避重试，每轮 sleep 20 秒，最多 6 次；还不行就进 `.deploy_git` 手动 push。

```powershell
# 验证
(Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 45).StatusCode
```

**检查**：新文章、封面图、分类页三个 URL 都要 200，缺一个都算没发完。


| 细节 | 不做会怎样 | 做的成本 |
|---|---|---|
| 图片压缩 | 首页变慢、仓库膨胀 | 一条脚本 |
| 表格控列 | 手机端不可读 | 写之前想一下 |
| 日志归位 | 问题无法回溯 | 一次配置 |
| Node 分版本 | 预览起不来 | 记住一条路径 |
| 部署验证 | 以为发了其实没发 | 两条命令 |

## 六、还有三件我刻意不做的事

- **不追新插件**。主题能跑就不动，插件升级留给“必须修”的时候。
- **不直接改主题源码**。要改就放 `source/_data` 或 override 目录，升级主题时不冲突。
- **不为了排版折腾半小时**。文章的价值在内容，表格歪一点可以接受，错别字不行。

维护博客跟维护代码一样，靠的不是热情，是把几个动作固化成习惯。
