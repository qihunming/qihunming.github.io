---
title: md文件如何编写
date: 2021-04-28 14:30:52
updated: 2026-12-02 10:10:00
categories:
  - 技术笔记
tags:
  - 编程
  - 博客
  - 学习
  - Markdown
toc: true
---

这篇是写给自己的备忘：Hexo 里一篇文章由「front-matter（头部配置）」+「正文」两部分组成，正文用 Markdown 写，需要更花哨的效果时再用 Hexo 的标签插件。

<!-- more -->

## 一、front-matter：文章的身份证

文件最上方两行 `---` 之间就是 front-matter，常用的就这几个字段：

```yaml
---
title: 文章标题                 # 必填，浏览器标签页和列表都会用
date: 2021-04-28 14:30:52       # 不写会用文件的创建时间
updated: 2026-12-02 10:10:00    # 可选，显示"最后更新"
categories:                     # 分类，决定文章归到哪个大类
  - 技术笔记
tags:                           # 标签，可以写多个，用来做关键词聚合
  - Markdown
  - Hexo
toc: true                       # 本文是否显示右侧目录（主题里设了 toc: 2 时默认全开）
---
```

写完之后不用管日期格式，Hexo 会按 `_config.yml` 里的 `date_format` 统一显示。

## 二、正文基础语法

| 想要的效果 | 写法 |
| --- | --- |
| 标题 | `## 二级标题`、`### 三级标题`（一篇文章只用一个 `#`） |
| 加粗 / 斜体 | `**加粗**`、`*斜体*` |
| 链接 | `[显示文字](https://hexo.io)` |
| 图片 | `![说明](/images/demo.png)` |
| 无序列表 | 行首 `-` 或 `*` |
| 有序列表 | 行首 `1.` |
| 引用 | 行首 `>` |
| 代码块 | 三个反引号包起来，后面写语言名 |
| 表格 | 用竖线分隔单元格，第二行写分隔行 |
| 分割线 | 单独一行 `---` |

代码块示例：

```javascript
function hello(name) {
  console.log('Hello, ' + name);
}
```

## 三、Hexo 标签插件

标签插件不是 Markdown 语法，而是 Hexo 自己的扩展，写法是 `{% 标签名 参数 %}`，用 `{% end标签名 %}` 收尾。

### 1、引用块（blockquote）

```bash
{% blockquote [作者[, 出处]] [链接] [链接标题] %}
引用的内容
{% endblockquote %}
```

引用书上的句子：

{% blockquote 唐代 韩愈 , 古今贤文·劝学篇 %}
书山有路勤为径，学海无涯苦作舟。
{% endblockquote %}

引用网络上的文章（带上出处链接）：

{% blockquote 半虹 https://blog.csdn.net/wsmrzx/article/details/81478945 %}
Hexo 系列（五）撰写文章。
{% endblockquote %}

### 2、代码块（codeblock）

普通的代码块：

```bash
{% codeblock %}
alert('Hello World!');
{% endcodeblock %}
```

指定语言（会按对应语言做语法高亮）：

```bash
{% codeblock lang:objc %}
[rectangle setX:10 y:10 width:20 height:20];
{% endcodeblock %}
```

带标题和链接的代码块：

```bash
{% codeblock 文件名 lang:bash https://hexo.io 官网 %}
hexo new "文章标题"
{% endcodeblock %}
```

### 3、图片（image）

```bash
{% image /images/demo.png 图片说明 %}
```

比 `![]()` 多一个好处：可以控制尺寸，写法是 `{% image /images/demo.png 说明 400x300 %}`。

### 4、链接（link）

```bash
{% link Hexo 官方文档 https://hexo.io/zh-cn/docs/ %}
```

外链加一个外链小图标，比裸链接好看。

### 5、原样输出（raw）

如果正文里确实要显示 `{% ... %}` 这种字样而不希望被解析，就用 raw 包起来：

```bash
{% raw %}{% blockquote %}{% endraw %}
```

## 四、写文章时的几个约定

1. **文件名用英文短横线**：`site-reboot.md`、`vue-permission.md`。中文文件名会在 URL 里变成一长串 `%E7%9A...`，分享出去很难看。
2. **一篇文章只放一个分类**，标签控制在 3～5 个。分类是「放在哪个书架」，标签是「检索用的关键词」。
3. **摘要**：在开头一段之后插入 `<!-- more -->`，首页就只显示这一段。
4. **配图**放到 `source/images/`，正文用 `/images/文件名.png` 引用，别用绝对路径。
5. **中文标点**：正文用中文标点，代码里用英文标点，混用最容易在渲染时出问题。
