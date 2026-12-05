---
name: kaxiaopu-open-api
description: 卡小铺开放接口接入技能。当用户需要用卡小铺(pay.ilinlink.com)实现下单、支付、查单、退款、关单、异步回调验签、对账时使用。基于线上真实 api.php?s= 接口。
---

# 卡小铺开放接口接入

## 核心事实（不要搞错）

卡小铺开放接口是**单入口 + 模块/方法**形式：

```
https://pay.ilinlink.com/api.php?s=pay/create
```

不是 RESTful 的 `/api/open/v1/payments` 之类路径。所有接口都走 `api.php?s=<模块>/<方法>`。

## 可用接口

| s 参数 | 用途 |
| --- | --- |
| `pay/submit` | 跳转型下单 |
| `pay/create` | JSON 型下单（推荐） |
| `pay/query` | 查单笔订单 |
| `pay/refund` | 退款（需后台开关） |
| `pay/refundquery` | 查退款 |
| `pay/close` | 关单 |
| `merchant/info` | 商户信息与统计 |
| `merchant/orders` | 订单列表对账 |
| `user/api_info.php?act=api` | Bearer Key 只读交易查询（另一个入口） |

## 接入步骤

1. 取商户 `pid` 与 `key`（后台支付接口页）。
2. 所有参数（含 `pid`、`timestamp`）排除空值和 `sign`/`sign_type` 后按 key 升序拼 `k=v&`，去尾 `&`。
3. MD5 签名：`md5(拼接串 + key)`；RSA：`sign_type=RSA` + 私钥 SHA256 签名 base64。
4. POST 到 `api.php?s=<模块>/<方法>`。
5. 响应验签（平台固定 RSA 签名，追加 `timestamp`/`sign_type`/`sign`）。
6. 支付结果以 `notify_url` 异步回调为准，必须验签 + 幂等。

## 参考文件

- `references/signature.md` — 签名拼接规则与示例
- `references/order.md` — 下单与查单
- `references/aftersale.md` — 退款/退款查询/关单
- `references/callback.md` — 异步回调验签
- `references/reconcile.md` — 对账与 Bearer 查单
- `examples/curl.md`、`examples/node.md`、`examples/python.md` — 各语言示例

## 常见坑

- `keytype=1` 商户只能用 RSA，传 MD5 会失败。
- 时间戳偏差必须 ≤ 300 秒。
- `notify_url` 域名可能需要在后台授权（域名白名单）。
- 退款需后台开启 `user_refund`，且真实动用资金——调用前必须确认业务意图。
- 同步跳转 `return_url` 不能作为发货依据。
- 回调与下单都要幂等。
