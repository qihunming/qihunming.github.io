# qihunming.github.io

qihun 的个人博客 —— 记录 Java / Vue / 运维折腾与日常思考。

- 线上地址：https://qihunming.github.io（2026-12-02 已用 `hexo deploy` 真实发布）
- 技术栈：Hexo 8.1.2 + hexo-theme-yilia + 自研科幻皮肤（星域背景 / 霓虹描边 / 玻璃卡片）

## 常用命令

```bash
npm install     # 首次安装依赖
npm run server  # 本地预览 http://localhost:4000
npm run build   # 构建到 public/
npm run deploy  # 构建并发布到 master（GitHub Pages 读取）
```

## 仓库结构

| 分支 | 内容 |
| --- | --- |
| `hexo` | 源码：文章、配置、主题 |
| `master` | 生成的静态页面（由 `hexo deploy` 写入） |

写文章只改 `source/_posts/`，调外观改 `themes/hexo-theme-yilia/source/scifi.css`。

## 文档

完整操作手册见 [docs/博客维护手册.md](docs/博客维护手册.md)：目录职责、分类规范、预览、提交、部署、排错。
