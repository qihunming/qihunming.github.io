---
title: 评论、RSS、统计：一个纯静态博客的周边是怎么配齐的
date: 2026-12-04 09:40:00
categories: 建站
tags:
  - giscus
  - RSS
  - 博客周边
  - GitHub Pages
toc: true
description: 静态博客没有后端，评论、订阅、访问统计都得借别人的服务。这篇写我最终选的 giscus + hexo-generator-feed + Search Console，以及被否掉的六个方案。
---

静态博客最尴尬的地方：正文能生成，周边全是“别人的服务”。评论要有数据库，统计要有埋点，RSS 要有订阅源。我一开始想全都自己搭，算了一下服务器和备案成本，立刻放弃了。

现在的组合是：**giscus 评论 + hexo-generator-feed 订阅 + Search Console 看搜索**，月成本 0 元。

<!-- more -->

## 一、一张表看完


| 能力 | 方案 | 依赖 | 成本 |
|---|---|---|---|
| 评论 | giscus（GitHub Discussions） | 公开仓库 + Discussions | 0 |
| 订阅 | hexo-generator-feed 生成 atom.xml | 无 | 0 |
| 统计 | Google Search Console | 域名验证 | 0 |
| 图片 | 直接放仓库 images 目录 | 无 | 0 |

## 二、评论：从 Disqus 一路试到 giscus

我按顺序试过五个方案，每个都卡在不同的地方：


| 方案 | 卡在哪 | 结论 |
|---|---|---|
| Disqus | 国内加载慢，免费版带广告 | 放弃 |
| Valine | 要 LeanCloud，存储和实名都要操心 | 放弃 |
| Waline | 要自己部署 Node 服务，等于又养一台机器 | 放弃 |
| utterances | 基于 Issue，每篇文章一条 issue，仓库会被刷满 | 放弃 |
| giscus | 基于 Discussions，零服务，GitHub 账号登录 | 采用 |

giscus 的原理很简单：页面加载一段脚本，它去读 GitHub Discussions 里对应文章的讨论串，登录、发帖、回复全在 GitHub 完成。博客本身不存任何评论数据。

配置分两步。第一步去 giscus.app 授权仓库、选分类，拿到四个值；第二步填进主题配置：

```yaml
giscus:
  enable: true
  repo: qihunming/qihunming.github.io
  repo-id: <giscus.app 生成的 R_ 开头 ID>
  category: Comments
  category-id: <分类 ID>
  mapping: pathname
  strict: 0
  reactions-enabled: 1
  emit-metadata: 0
  input-position: top
  theme: light
  lang: zh-CN
```

`mapping: pathname` 是关键：评论跟着 URL 走，改标题不影响已有评论，改永久链接就会“丢评论”。

**最大的坑是登录。** 我原本以为微信、QQ 网页登录能接进来，实测不行：giscus 走的是 GitHub OAuth，第三方登录需要企业资质和备案，个人站拿不到。所以站内文案要提前说清楚“评论需要 GitHub 账号”，否则读者写完一长段，点发送才发现要登录，体验很差。我在评论区上方加了一句提示，无效评论明显少了。

## 三、RSS：别自己写 XML

Hexo 有现成插件，装完在 `_config.yml` 里加三行：

```yaml
feed:
  type: atom
  path: atom.xml
  limit: 20
```

生成后 `https://qihunming.github.io/atom.xml` 直接可用，Feedly、Inoreader 都能订阅。两个细节：

- **limit 别设太大**。20 篇足够，全文输出会让文件到几百 KB，阅读器拉取变慢。
- **摘要还是全文**。我选全文，因为读者点进来和在这里看体验一致；如果靠流量，就用摘要。

我也试过用第三方（Feedburner 之类）托管，最后发现多一层跳转、还多一个会挂的依赖，不如直接把 atom.xml 暴露出去。

## 四、统计：我放弃了“看数据”

静态站没有访问日志，想要 PV/UV 只有三条路：

1. 装 Google Analytics：国内加载不稳定，还会拖慢首屏；
2. 自建 Umami/Plausible：要服务器，一年几百块；
3. 不统计，只看搜索和互动。

我选了第三条。现在的“数据”只有两个来源：


| 指标 | 来源 | 能看到什么 | 频率 |
|---|---|---|---|
| 搜索曝光与点击 | Search Console | 哪些词带来流量、哪些文章有曝光没点击 | 每周一次 |
| 评论与讨论 | giscus / Discussions | 哪篇真的有人看完并想说话 | 随手 |
| Star 与 Fork | GitHub 仓库 | 有没有人真的想复用 | 每月一次 |

这套指标很粗，但够用。写博客的目的是把踩过的坑留下来，不是做增长。真要知道“哪篇最受欢迎”，评论区比 PV 诚实得多。

## 五、照抄的话，按这个顺序做

1. 仓库设为 public，Settings → General → Features 勾上 Discussions；
2. 建一个 `Comments` 分类（Announcements 格式），避免每篇都新建分类；
3. 打开 giscus.app，填仓库名，选 mapping=pathname，拿到 repo-id 和 category-id；
4. 把四行配置填进主题，本地起服务，用两个 GitHub 账号互评一次；
5. 装 feed 插件，访问 `/atom.xml` 确认是 XML 不是 404；
6. Search Console 加域名，提交 sitemap（Hexo 自带 `sitemap.xml`）。

## 六、一句话总结

静态博客的周边，能用“借”的就别“建”。评论借 GitHub、订阅借插件、统计借搜索引擎，剩下唯一要自己写的，是内容。
