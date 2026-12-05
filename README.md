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

> **不想写代码、想直接开店卖货**：卡小铺卖家开店说明也在公开仓，同样不用注册就能看 ——
> [GitHub](https://github.com/a368359418/kaxiaopu-market) ｜ [Gitee 镜像](https://gitee.com/lu-wulei/kaxiaopu-market) —— 开店四步、支付/实物/虚拟三大业务、货源广场、自动发卡、免登录查单，都在里面。

## 先说清楚：这套接口长什么样

卡小铺开放接口是**单入口 + 模块/方法**形式，所有请求发往同一地址：

```text
https://pay.ilinlink.com/api.php?s=pay/create
```

通过 `s` 参数指定方法（`pay/create`、`pay/query`、`pay/refund` …）。
**不是** RESTful 的 `/api/open/v1/payments` 之类路径——别按那套猜参数。

## 平台做什么、你做什么

<table width="100%">
<thead><tr><th>平台做</th><th>你做</th></tr></thead>
<tbody>
<tr><td>下单、收钱、支付状态与终态通知</td><td>商品、库存、定价、页面</td></tr>
<tr><td>查单、关单、退款、退款查询、对账</td><td>发货：发卡密、开通服务、寄快递、开票、售后</td></tr>
<tr><td>每单费用明细与结算</td><td>自己的订单库、对账、客服</td></tr>
<tr><td>签名、IP 白名单、频控等安全能力</td><td>保管和轮换自己的密钥</td></tr>
</tbody></table>

**发货是你自己的事**：收银页上不放货，`return_url` 也不代表付款成功——到底成没成，只认**查单**或**验过签的事件通知**。

## 接口一览

<table width="100%">
<thead><tr><th>方法</th><th>接口（<code>s</code> 参数）</th><th>作用</th></tr></thead>
<tbody>
<tr><td>GET/POST</td><td><code>pay/submit</code></td><td>创建订单并跳转支付（输出页面）</td></tr>
<tr><td>POST</td><td><code>pay/create</code></td><td>创建订单，返回结构化支付参数（推荐）</td></tr>
<tr><td>POST</td><td><code>pay/query</code></td><td>按平台单号或商户单号查单</td></tr>
<tr><td>POST</td><td><code>pay/refund</code></td><td>发起退款（需后台开启自助退款）</td></tr>
<tr><td>POST</td><td><code>pay/refundquery</code></td><td>查询退款结果</td></tr>
<tr><td>POST</td><td><code>pay/close</code></td><td>关闭未支付订单</td></tr>
<tr><td>POST</td><td><code>merchant/info</code></td><td>商户状态、结算方式与交易统计</td></tr>
<tr><td>POST</td><td><code>merchant/orders</code></td><td>订单列表分页拉取，用于财务对账</td></tr>
<tr><td>GET</td><td><code>user/api_info.php?act=api</code></td><td>Bearer Key 只读交易查询（另一个入口）</td></tr>
<tr><td>—</td><td>下单传 <code>notify_url</code></td><td>支付成功后平台回传 <code>TRADE_SUCCESS</code></td></tr>
</tbody></table>

## 签名体系

<table width="100%">
<thead><tr><th>签名</th><th>用途</th></tr></thead>
<tbody>
<tr><td><code>MD5</code>（默认）</td><td><code>md5(拼接串 + 商户key)</code>，拼接串按 key 升序、去空值、去尾 <code>&amp;</code></td></tr>
<tr><td><code>RSA</code></td><td><code>sign_type=RSA</code>，商户私钥 SHA256withRSA + base64</td></tr>
<tr><td>平台响应</td><td>自动追加 <code>timestamp</code> / <code>sign_type=RSA</code> / <code>sign</code>，商户用平台公钥验签</td></tr>
</tbody></table>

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

<table width="100%">
<thead><tr><th>#</th><th>文档</th><th>内容</th></tr></thead>
<tbody>
<tr><td>01</td><td><a href="docs/01-quickstart.md">快速开始</a></td><td>5 分钟跑通首单</td></tr>
<tr><td>02</td><td><a href="docs/02-integration-guide.md">接入准备与签名</a></td><td>pid/key、MD5/RSA、时间戳与响应验签</td></tr>
<tr><td>03</td><td><a href="docs/03-api-reference.md">API 参考</a></td><td>接口总览、公共参数、前置条件</td></tr>
<tr><td>04</td><td><a href="docs/04-errors-and-troubleshooting.md">错误码与排障</a></td><td>通用错误码与常见报错速查</td></tr>
<tr><td>05</td><td><a href="docs/05-webhook-verification.md">webhook 验签</a></td><td>回调字段、验签、幂等与响应</td></tr>
<tr><td>06</td><td><a href="docs/06-cashier-integration.md">收银页对接与终端矩阵</a></td><td>method/device、PC/H5/微信内/App</td></tr>
<tr><td>07</td><td><a href="docs/07-fees-and-limits.md">费率与限额</a></td><td>费率区间、限额分档、到账</td></tr>
<tr><td>08</td><td><a href="docs/08-refund-and-reconciliation.md">退款与对账</a></td><td>退款/查退款/关单/对账/Bearer 查单</td></tr>
<tr><td>09</td><td><a href="docs/09-security-redlines.md">安全红线</a></td><td>密钥边界、幂等、重试语义</td></tr>
<tr><td>10</td><td><a href="docs/10-changelog.md">更新日志</a></td><td>变更公告入口</td></tr>
<tr><td>11</td><td><a href="docs/11-go-live-checklist.md">上线检查清单</a></td><td>Go-Live Checklist</td></tr>
<tr><td>12</td><td><a href="docs/12-credential-key-management.md">凭证与密钥管理</a></td><td>三类凭证、轮换与风控</td></tr>
<tr><td>13</td><td><a href="docs/13-epay-compat-integration.md">易支付兼容接入</a></td><td>三值配置、已核对系统</td></tr>
<tr><td>14</td><td><a href="docs/14-settlement-and-accounts.md">结算与到账账号</a></td><td>merchant/info、到账时效</td></tr>
<tr><td>15</td><td><a href="docs/15-wechat-jsapi-setup.md">微信支付开通与拉起</a></td><td>JSAPI、平台桥接与自管</td></tr>
</tbody></table>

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
