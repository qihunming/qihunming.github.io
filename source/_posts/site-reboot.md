---
title: 站点重启：从 Hexo 模板到深空科幻皮肤
date: 2026-12-02 10:30:00
updated: 2026-12-02 10:30:00
categories:
  - 建站
tags:
  - Hexo
  - Yilia
  - 折腾
toc: true
---

这个仓库放了一堆模板文件很久了：`title` 还叫 again，头像空着，RSS 和部署插件都没装。趁着这次整理，把站点从「能跑」改成「能看、能写、能发」。

> **一句话总结**：配置补全、皮肤重做、内容归位、流程写死成一份手册。

<!-- more -->

## 一、这次改了什么

**配置层**

- `_config.yml`：站点名、副标题、描述、关键词、作者、时区、`url` 全部补齐；`url` 改为 `https://qihunming.github.io`，否则分享卡片和 RSS 里的链接都是 `example.com`。
- 依赖补齐：`hexo-generator-feed`（让 `/atom.xml` 真的能生成）和 `hexo-deployer-git`（没有它 `hexo deploy` 直接报错）。
- 部署地址从 SSH 改成 HTTPS，没配 SSH key 的机器也能推。
- 摘要分隔符显式写成 `<!-- more -->`，首页只露开头。
- 新文章文件名改成 `:year-:month-:day-:title.md`，按日期排序更直观。

**皮肤层**

- 新增 `scifi.css`、`scifi.js`，不改主题原文件，全部用覆盖式样式，升级主题也不冲突。
- 背景：深空底色 + 三团星云 + 64px 的 HUD 网格，叠加一层 canvas 星空（星点闪烁、缓慢漂移、鼠标视差、偶发流星）。
- 卡片：半透明玻璃面板、青色/紫色霓虹描边、四角 HUD 装饰线、hover 微抬升。
- 左栏：头像外圈加了一圈旋转的锥形渐变光环，站点名做成渐变字。
- 正文：标题带发光色条、代码块深色描边、行内代码荧光、引用块青色左边线、表格暗色化。
- 细节：霓虹滚动条、青色选区、回到顶部按钮；`prefers-reduced-motion` 下自动关闭动效。

**内容层**

- 删掉 Hexo 自带的 Hello World 示例（归档到 `docs/legacy/`）。
- 本文补上首篇日志，记录这次改动。
- 《md 文件如何编写》补齐了没写完的部分，加了分类和标签。
- 新增「分类」「标签」两个索引页，顶部导航四项都能真正点开。

## 二、目录怎么分

```
qihunming.github.io/
├─ _config.yml          # 站点主配置（改这里最多）
├─ package.json         # 依赖与命令（npm run xxx）
├─ scaffolds/           # hexo new 时套用的模板
├─ source/              # 你写的东西
│  ├─ _posts/           # 文章，一篇一个 .md
│  ├─ categories/       # 分类索引页
│  ├─ tags/             # 标签索引页
│  └─ images/           # 文章配图
├─ themes/hexo-theme-yilia/
│  ├─ _config.yml       # 主题配置（菜单/头像/打赏/目录）
│  ├─ layout/           # 页面模板
│  └─ source/           # 主题静态资源（scifi.css / scifi.js 就在这）
├─ docs/                # 维护手册与历史归档
├─ logs/                # 构建、安装日志
└─ public/              # 构建产物，别手改，可随时删
```

## 三、写作只需要记住三件事

1. **分类定归属，标签定关键词。** 分类用大类（建站 / 技术笔记 / 项目复盘 / 生活随笔），标签用具体技术（Hexo、Vue、Redis）。
2. **文件名用英文或数字**，中文文件名在 URL 里会被转义成一长串 `%E7...`，不好看也不好分享。
3. **摘要写在 `<!-- more -->` 之前**，首页卡片就只显示这一段。

完整流程、提交与部署命令都放在 `docs/博客维护手册.md` 里，照着做就行。
