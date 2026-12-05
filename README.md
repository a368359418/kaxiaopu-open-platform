<img width="1320" height="477" alt="image" src="https://github.com/user-attachments/assets/00010192-dc8f-4110-b761-f6f0ee52136d" />

# 卡小铺开放平台 · 个人 / 企业支付宝与微信收款接口接入资料

> 一句话：**你负责卖货和发货，我们负责收钱、把状态讲清楚、按设置把钱结给你。**

这是卡小铺开放平台的**公开接入资料**：15 篇接入文档、四语言签名示例、本地零依赖演示、给 AI 编码助手的 Skill。
这里是接入资料，**不是官方 SDK**——我们不发包，示例代码是给你直接抄的参考实现。

**直接找**：[接口一览](#接口一览) | [五分钟上手](#五分钟上手) | [易支付协议兼容接入](docs/13-epay-compat-integration.md) | [结算与到账账号](docs/14-settlement-and-accounts.md) | [微信支付开通与拉起](docs/15-wechat-jsapi-setup.md) | [文档目录](#文档目录) | [常见问题](#常见问题)

> 线上入口（买家浏览与卖家中心 / 免费开店都在这里）：https://pay.ilinlink.com/
>
> 可点击演示（不用注册、零联网，数据全为演示值；在浏览器里点着走完「申请 → 收款 → 到账」）：https://open.ilinlink.com/demo
>
> 在线文档中心（接入文档与 API 参考，可下载文档包与 Skill 包）：https://open.ilinlink.com/docs/ ｜ [Skill 页](https://open.ilinlink.com/skills/) ｜ [文档与 Skill 下载](https://open.ilinlink.com/downloads/)
>
> 开通流程 · 个人接入说明：https://pay.ilinlink.com/guide.html ｜ 免登录查单 / 在线投诉：https://pay.ilinlink.com/order.html

## 你已经有系统，只缺「收钱」这一环？

卡密、激活码、课程、专栏、电子书、软件、素材模板、会员权益、游戏道具——凡是线上交付的数字商品都能用它收款；当面交易的实物也可以。

**没有营业执照也没关系——个人就能申请。** 主体类型选「个人」：一张身份证 + 一张本人银行卡，跟着向导走完入驻；个体工商户与企业同样支持。个人网站、个人开发者、个人用户都是同一套接口，网站只需要在**服务器端**调用接口，页面、商品和发货都留在你自己的系统里。

这套接口就是干这个的：帮你把**支付宝和微信**收进来，告诉你「钱到没到」，再把钱结给你。下单、查单、关单、退款、退款查询，外加只读的「商户信息 / 交易查询 / 对账」——覆盖从收款到对账的完整链路。

**钱由有支付牌照的支付机构收和结，不经过我们的账户**——平台是收单外包服务机构，只负责把状态讲清楚、按约定结算，货还是你的系统自己发。

系统里已经装着「易支付 / 彩虹支付」类插件？不用改代码：把**网关地址 / 商家 ID / 商户密钥**三个值填进插件，就能用同一条收款链。我们提供易支付协议兼容接入面，兼容该协议的多种接口（`submit.php` 表单收单 / `mapi.php` 程序化收单 / `api.php` 查询），见[易支付协议兼容接入](docs/13-epay-compat-integration.md)。

已兼容 **Sub2API**（主动查单走 `POST api.php`）与 **New API**（建单走 `POST submit.php` 表单）的用户，把同样的网关地址 / 商家 ID / 商户密钥填进它们内置的易支付配置即可，不用改代码；两者的通知与回跳都按同一条收款链走通。

## 先说清楚：这套接口长什么样

卡小铺开放接口是**单入口 + 模块/方法**形式，所有请求发往同一地址：

```text
https://pay.ilinlink.com/api.php?s=pay/create
```

通过 `s` 参数指定方法（`pay/create`、`pay/query`、`pay/refund` …）。
**不是** RESTful 的 `/api/open/v1/payments` 之类路径——别按那套猜参数。

<img width="1398" height="531" alt="image" src="https://github.com/user-attachments/assets/3eee3ebb-77ff-4e51-aff1-b0c367ee352a" />

## 平台做什么、你做什么

| 平台做 | 你做 |
| --- | --- |
| 下单、收钱、支付状态与终态通知 | 商品、库存、定价、页面 |
| 查单、关单、退款、退款查询、对账 | 发货：发卡密、开通服务、寄快递、开票、售后 |
| 每单费用明细与结算 | 自己的订单库、对账、客服 |
| 签名、IP 白名单、频控等安全能力 | 保管和轮换自己的密钥 |

**发货是你自己的事**：收银页上不放货，`return_url` 也不代表付款成功——到底成没成，只认**查单**或**验过签的事件通知**。

## 接口一览

| 方法 | 接口（`s` 参数） | 作用 |
| --- | --- | --- |
| GET/POST | `pay/submit` | 创建订单并跳转支付（输出页面） |
| POST | `pay/create` | 创建订单，返回结构化支付参数（推荐） |
| POST | `pay/query` | 按平台单号或商户单号查单 |
| POST | `pay/refund` | 发起退款（需后台开启自助退款） |
| POST | `pay/refundquery` | 查询退款结果 |
| POST | `pay/close` | 关闭未支付订单 |
| POST | `merchant/info` | 商户状态、结算方式与交易统计 |
| POST | `merchant/orders` | 订单列表分页拉取，用于财务对账 |
| GET | `user/api_info.php?act=api` | Bearer Key 只读交易查询（另一个入口） |
| — | 下单传 `notify_url` | 支付成功后平台回传 `TRADE_SUCCESS` |

## 签名体系

| 签名 | 用途 |
| --- | --- |
| `MD5`（默认） | `md5(拼接串 + 商户key)`，拼接串按 key 升序、去空值、去尾 `&` |
| `RSA` | `sign_type=RSA`，商户私钥 SHA256withRSA + base64 |
| 平台响应 | 自动追加 `timestamp` / `sign_type=RSA` / `sign`，商户用平台公钥验签 |

三条铁律：

1. 收银页打开、买家跳回、点「我已完成支付」，**都不算付款成功**。只有查单结果或验过签的通知才算。
2. 重试必须**同一 `requestId`、同一份请求内容**；收到 `409` 查单，不要换单号重新下单。
3. 私钥**永远不进浏览器、不进仓库、不进日志**。费率和限额不要写死，以每单费用明细和后台为准。

## 资金与结算

- 资金由**有支付牌照的支付机构**收付与结算，进你自己的结算账户；平台是收单外包服务机构，不触碰资金。
- 服务费按签约方案与资质确定，现役区间 **1.5% ～ 2.8%**，存量商户按冻结费率；手续费 0.01 元起。
- 支付成功后按约定结算，当前为**次日中午前到账（含节假日）**，无需手动提现。
- 入驻与 API 对接免费；开通收款按所选方案计费，以后台回显为准。

## 五分钟上手

```bash
# 1. 用示例验证签名拼串（四语言输出必须一致）
node examples/node/sign.js

# 2. 配置凭证（只放服务端）
export KXP_PID=1000 KXP_KEY=your_key

# 3. 下一笔单
node examples/node/create-order.js

# 4. 本地整链演示（零依赖、断网可跑）
node demo/h5-cashier/server.js
node demo/h5-cashier/smoke.js
```

## 文档目录

| # | 文档 | 内容 |
| --- | --- | --- |
| 01 | [快速开始](docs/01-quickstart.md) | 5 分钟跑通首单 |
| 02 | [接入准备与签名](docs/02-integration-guide.md) | pid/key、MD5/RSA、时间戳与响应验签 |
| 03 | [API 参考](docs/03-api-reference.md) | 接口总览、公共参数、前置条件 |
| 04 | [错误码与排障](docs/04-errors-and-troubleshooting.md) | 通用错误码与常见报错速查 |
| 05 | [webhook 验签](docs/05-webhook-verification.md) | 回调字段、验签、幂等与响应 |
| 06 | [收银页对接与终端矩阵](docs/06-cashier-integration.md) | method/device、PC/H5/微信内/App |
| 07 | [费率与限额](docs/07-fees-and-limits.md) | 费率区间、限额分档、到账 |
| 08 | [退款与对账](docs/08-refund-and-reconciliation.md) | 退款/查退款/关单/对账/Bearer 查单 |
| 09 | [安全红线](docs/09-security-redlines.md) | 密钥边界、幂等、重试语义 |
| 10 | [更新日志](docs/10-changelog.md) | 变更公告入口 |
| 11 | [上线检查清单](docs/11-go-live-checklist.md) | Go-Live Checklist |
| 12 | [凭证与密钥管理](docs/12-credential-key-management.md) | 三类凭证、轮换与风控 |
| 13 | [易支付兼容接入](docs/13-epay-compat-integration.md) | 三值配置、已核对系统 |
| 14 | [结算与到账账号](docs/14-settlement-and-accounts.md) | merchant/info、到账时效 |
| 15 | [微信支付开通与拉起](docs/15-wechat-jsapi-setup.md) | JSAPI、平台桥接与自管 |

## 常见问题

**个人能申请吗？** 能。主体类型选「个人」，身份证 + 本人银行卡即可完成商户进件；接口与个体户 / 企业一致。

**微信和支付宝都能收吗？** 两条通道都支持。微信 JSAPI 仅限微信内浏览器打开收银页；微信外手机浏览器与 App 内走 H5 收银页。

**已有易支付 / 彩虹支付插件怎么切？** 网关地址、商家 ID、商户密钥三格填回插件即可，不用改代码。

**要交搭建费 / 入驻费吗？** 入驻与 API 对接免费；开通收款按所选方案计费，以后台回显为准。

**有沙箱吗？** 沙箱应用需平台审批开通，只做本地模拟，不产生真实资金，也不验证生产权限、定价与通道能力。可先用本仓 `demo/` 本地演示 + 上线检查清单 + 第一笔线上小额单人工陪盯。

## 目录结构

```text
README.md          本文件
MANIFEST.json      机器可读清单（版本、逐文件 hash、发布记录）
PUBLISHING.md      公开发布参数与流程
docs/              接入文档 15 篇
examples/          Node.js / Java / PHP / Python + webhook-node 签名示例
demo/h5-cashier/   本地收银演示（回环 + 假数据，零外部依赖）
skill/             商家接入 Skill（给 AI 编码助手，与 docs 同源）
releases/          变更公告正文（与后台公告、更新日志共用同一份）
LICENSE            文档内容许可
LICENSE-CODE       示例代码许可
```

## 许可

- **内容**（文档、接入说明、变更公告、图示文本）：[CC BY 4.0](LICENSE) —— 可自由转载与演绎，须署名并标明修改。
- **示例代码**（`examples/`、`demo/`、`skill/examples/`）：[MIT](LICENSE-CODE)。

## 反馈

发现文档与接口对不上、或示例代码有问题，欢迎开 Issue；我们会在后续版本修正并记入 `releases/release-notes.json`。

## 免责

接入和上线以平台在线合同、商户后台显示的实际配置、以及接口的真实行为为准。本文档所述费率、限额、到账时效与通道放行状态会调整，不写死具体数字；平台保留解释与调整权利。

## 官方QQ群
群号 1139165090 

