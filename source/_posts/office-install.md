---
title: Office 正版安装与部署工具（ODT）
date: 2026-11-24 09:30:00
updated: 2026-12-02 20:00:00
categories:
  - 环境搭建
tags:
  - Office
  - 办公软件
  - Windows
toc: true
---

Office 装不上、装完激活失败、装了两个版本互相打架——基本都是「安装方式」的问题。微软现在的主推方式是 **Microsoft 365 订阅** 和 **Office Deployment Tool（ODT）**，用 ODT 装能做到干净、可控、可批量。

<!-- more -->

## 一、先分清三种「Office」

| 类型 | 付费方式 | 适合 |
| --- | --- | --- |
| Microsoft 365（家庭/个人） | 按年/月订阅 | 个人长期用，始终最新版本 |
| Office 家庭和学生版 2021/2024 | 一次性买断 | 不想订阅，够用就好 |
| Office LTSC（企业长期服务版） | 企业批量授权 | 单位统一部署 |

免费替代也完全够日常：**WPS Office**（https://www.wps.cn/ ）、**LibreOffice**（https://www.libreoffice.org/ ）。

> 提醒：网上流传的「KMS 激活工具、一键激活脚本」不要用。它们大多会改系统服务、装后门，且属于侵权；公司电脑上跑这个，IT 审计一查一个准。

## 二、微软 365 安装（最简单）

1. 登录 https://www.microsoft.com/microsoft-365
2. 购买/兑换后在「服务与订阅」页点「安装」
3. 下载 `OfficeSetup.exe`，双击后它会自己下载安装
4. 装完打开任意一个组件，用买订阅的账号登录即激活

这个过程不需要产品密钥，授权绑在账号上。

## 三、用 ODT 干净安装（推荐给折腾党）

ODT 是官方部署工具，好处是：**先卸载旧版、只装需要的组件、可选语言**。

### 1. 下载 ODT

https://www.microsoft.com/download/details.aspx?id=49117

解压得到一个 `setup.exe` 和几个示例 XML。

### 2. 写配置文件

新建 `install.xml`（UTF-8 编码）：

```xml
<Configuration>
  <Add OfficeClientEdition="64" Channel="Current">
    <Product ID="O365ProPlusRetail">
      <Language ID="zh-CN" />
      <ExcludeApp ID="Groove" />   <!-- 不要 OneDrive 同步 -->
      <ExcludeApp ID="Teams" />
    </Product>
  </Add>
  <RemoveMSI />                   <!-- 先清掉旧的 MSI 版 Office -->
  <Display Level="Full" AcceptEULA="TRUE" />
</Configuration>
```

几个关键字段：

| 字段 | 说明 |
| --- | --- |
| `OfficeClientEdition` | `64` 或 `32`，**优先 64 位** |
| `Channel` | `Current`（月度）、`MonthlyEnterprise`、`PerpetualVL2021` |
| `Product ID` | 365 用 `O365ProPlusRetail`；2021 用 `ProPlus2021Volume` |
| `RemoveMSI` | 装之前清掉旧版本，避免冲突 |

### 3. 执行部署

管理员身份打开 CMD，切到 ODT 目录：

```bat
setup.exe /configure install.xml
```

它会显示下载进度，装完自动打开 Word 让你登录激活。

### 4. 卸载同样用 ODT

```xml
<Configuration>
  <Remove All="TRUE" />
  <Display Level="Full" AcceptEULA="TRUE" />
</Configuration>
```

```bat
setup.exe /configure remove.xml
```

这比控制面板卸载干净得多。

## 四、常见故障

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 提示「无法安装，因为已有 32/64 位版本」 | 位数冲突 | 先用 ODT 的 `Remove All` 清掉，再装 |
| 安装卡在 2% / 一直转圈 | 网络到 CDN 不稳 | 换网络或挂代理重试；ODT 支持断点续传 |
| 打开提示「产品未激活」 | 账号没登录/订阅过期 | 文件 → 账户 → 登录购买账号 |
| Word 打开文档乱码 | 字体缺失 | 装常用字体（宋体/黑体/微软雅黑）或换字体 |
| 提示许可证被用于其他设备 | 订阅设备数超限 | 到账号页注销旧设备 |
| 和 WPS 抢默认打开方式 | 关联冲突 | 设置 → 应用 → 默认应用里指定 |

## 五、办公环境里的三个实用设置

1. **自动保存**：文件 → 选项 → 保存，把「自动保存」间隔改到 5 分钟。
2. **关闭开始屏幕**：选项 → 常规，取消「启动时显示开始屏幕」，打开更快。
3. **默认字体**：新建空白模板改好字号字体，另存为 `Normal.dotm` 覆盖，之后新建文档直接符合规范。

## 六、小结

个人用：订阅 365，账号登录即用。
要多台机器/单位统一装：ODT + XML，一次写好配置文件，以后复制粘贴就行。
不想花钱：WPS 或 LibreOffice，日常写文档、做表格、开 PPT 完全没问题。
