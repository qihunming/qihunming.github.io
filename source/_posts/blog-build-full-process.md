---
title: 博客搭建全过程：架构、选型与每一步的取舍
date: 2026-12-04 11:00:00
categories: 建站
tags:
  - Hexo
  - GitHub Pages
  - 架构
  - 建站
toc: true
description: 从选引擎、选主题到域名、评论、部署，把个人博客从零到上线的完整链路写一遍，每个选择都附上当时否掉的替代方案。
---

这个博客从决定做到第一篇上线，用了一个周末。真正花时间的不是敲命令，是选型：引擎选哪个、托管放哪、主题用哪套、评论怎么办。

这篇按“架构 → 选型 → 八步落地 → 目录 → 部署 → 踩坑”写，照着做能复现一个一样的站点。

<!-- more -->

## 一、最终架构


| 层 | 选型 | 作用 |
|---|---|---|
| 内容 | Markdown + front-matter | 一篇一个文件，全在 git 里 |
| 生成 | Hexo（Node） | 渲染成静态 HTML |
| 主题 | hexo-theme-yilia | 侧边栏 + 时间轴，轻 |
| 托管 | GitHub Pages | 免费、自带 HTTPS、CDN |
| 部署 | hexo deploy + git push | public 推到 master 分支 |
| 周边 | giscus + feed + Search Console | 评论、订阅、搜索数据 |

数据流很直白：

```text
本地 Markdown
   ↓ hexo generate
public/（纯静态文件）
   ↓ hexo deploy（复制到 .deploy_git）
GitHub master 分支
   ↓ Pages 构建
https://qihunming.github.io
```

没有数据库、没有容器、没有反向代理。挂了就是 GitHub 挂了，跟我没关系。

## 二、四个选型，每个都说清楚为什么

### 1. 引擎：Hexo 而不是 Hugo / WordPress


| 候选 | 优势 | 否掉的原因 |
|---|---|---|
| Hexo | Node 生态、中文资料多、插件全 | — |
| Hugo | 构建极快、单二进制 | 主题要重写，现有链接全变 |
| WordPress | 后台可视、插件多 | 要服务器 + 数据库 + 备份，维护成本高 |

### 2. 托管：GitHub Pages 而不是 VPS


| 候选 | 年成本 | 否掉的原因 |
|---|---|---|
| GitHub Pages | 0 | — |
| 阿里云轻量 | 约 100 元 | 要备案、要续费、要自己配 HTTPS |
| 语雀/Notion | 0 | 导出受限，样式不可控 |

### 3. 主题：Yilia 而不是 NexT

NexT 功能全，但配置项多到需要读半天文档；Yilia 结构简单，侧边栏 + 时间轴就是全部，改起来一眼能看懂。缺点是年久失修，移动端有些细节要自己补。

### 4. 评论：giscus 而不是 Disqus

理由在上一篇写过了：零服务、无广告、数据在 GitHub。代价是读者要有 GitHub 账号。

## 三、从零到上线的八步

**第一步，装环境。** Node 20、Git、一个编辑器。Node 版本别追新，Hexo 对 22 的支持时好时坏。

**第二步，初始化。**

```bash
npx hexo init blog
cd blog
npm install
```

**第三步，先跑起来。** `npx hexo server`，看到默认页面再往下走。这一步不过，后面全是白搭。

**第四步，换主题。** 把主题 clone 到 `themes/`，改 `_config.yml` 的 `theme:`，重启。

**第五步，改站点配置。** 四件事必须改：`title`、`author`、`url`、`permalink`。permalink 一旦发布就别再动，动了旧链接全 404。

**第六步，建仓库。** 仓库名必须是 `<用户名>.github.io`，Pages 才会挂在根路径。源码推 `hexo` 分支，产物推 `master`。

**第七步，配周边。** 评论、RSS、404、favicon，四个配完再开始写文章。

**第八步，写第一篇再部署。** 别等攒十篇，先用一篇把“本地 → 线上”整条链路跑通。

## 四、目录结构

```text
blog/
  source/
    _posts/        文章
    about/         关于页
    images/        配图，按主题分目录
    downloads/     可下载附件
  themes/          主题（尽量不改源码）
  logs/            构建、部署、截图日志（不进 git）
  docs/            维护手册
  _config.yml      站点配置
```

几个约定：图片按主题建子目录（`images/novel/`、`images/daomubiji/`），别全堆在根下；附件统一放 `downloads/`，文章里用绝对路径 `/downloads/xxx.xlsx`。

## 五、部署链路与回滚

`hexo deploy` 实际做的事：把 `public/` 复制进 `.deploy_git`，提交，推到 master。所以出问题时有三个回滚点：

1. 源码在 `hexo` 分支，随时可以重来；
2. 产物在 `.deploy_git`，可以 `git reset --hard` 回到上一版；
3. GitHub 上每次部署都是一个 commit，能直接 revert。


| 故障 | 表现 | 处理 |
|---|---|---|
| 推送超时 | Failed to connect to github.com:443 | sleep 20 重试，最多 6 次 |
| 推上去了但没变 | Pages 构建延迟 | 等 1–2 分钟，看 Actions/环境状态 |
| 新文章 404 | permalink 或文件名不一致 | 核对 slug 与日期 |
| 图片 404 | 路径大小写或目录没推 | 检查 images 是否被 git 忽略 |

## 六、踩过的坑

- **Node 版本**：系统 Node 20 跑 server 报 `ERR_REQUIRE_ESM`，预览必须用 Node 22；
- **CNAME**：自定义域名要放 `source/CNAME`，否则每次部署都被清掉；
- **permalink 改动**：从 `:title/` 改成 `:year/:month/:day/:title/`，所有外链失效，只能加跳转；
- **图片太大**：第一版首页 8 秒才开，压图后 1.5 秒；
- **评论没人用**：不是配置问题，是没告诉读者需要 GitHub 登录。

## 七、成本账


| 项目 | 费用 | 备注 |
|---|---|---|
| 域名 | 0（用 github.io 二级域） | 自定义域名约 60–100 元/年 |
| 托管 | 0 | GitHub Pages 免费 |
| 评论 | 0 | giscus |
| 时间 | 一个周末 + 每周 2 小时 | 写作另算 |

这套方案适合“想长期写、但不想养服务器”的人。如果你的博客要接支付、要跑后台、要自定义统计，那就别硬套，直接上 VPS 更省心。
