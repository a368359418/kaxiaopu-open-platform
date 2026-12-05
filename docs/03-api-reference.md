# 卡小铺开放接口文档

> 版本 1.0.0 · 更新 2026-12-05 · 本套接口对应线上真实运行的 `api.php`，商户按本文档接入即可真实调通。

## 一句话说明

卡小铺开放接口采用「单入口 + 模块/方法」形式，所有请求发往同一个地址，通过 `s` 参数指定要调用的接口：

```
https://pay.ilinlink.com/api.php?s=pay/create
```

完整流程：**下单 → 支付 → 异步回调 → 查单/退款/关单 → 对账**，每个环节都有对应接口，全部为系统现有能力。

## 接口一览

| 环节 | 接口（`s` 参数） | 请求方式 | 说明 |
| --- | --- | --- | --- |
| 下单（跳转支付） | `pay/submit` | GET/POST | 创建订单并跳转收银台或支付方式 |
| 下单（JSON 返回） | `pay/create` | POST | 创建订单并返回支付参数，适合前后端分离 |
| 查询订单 | `pay/query` | POST | 按平台单号或商户单号查单笔 |
| 申请退款 | `pay/refund` | POST | 对已支付订单发起退款 |
| 查询退款 | `pay/refundquery` | POST | 按退款单号查退款结果 |
| 关闭订单 | `pay/close` | POST | 关闭未支付订单 |
| 商户信息 | `merchant/info` | POST | 商户状态、结算方式、今日/昨日交易统计 |
| 订单列表 | `merchant/orders` | POST | 分页拉取订单，用于财务对账 |
| 异步通知 | 下单时传 `notify_url` | 平台回传 | 支付成功后本站服务器回传 `TRADE_SUCCESS` |
| 交易查询（Bearer） | `user/api_info.php?act=api` | GET | 另一套只读查单接口，Key 鉴权，见第 10 篇 |

## 接入前置条件

1. 在平台注册商户并开通收款权限（`pre_user.pay=1`；`pay=2` 且后台开启审核时需先过审）。
2. 在商户后台「支付接口」页获取 **商户 ID（pid）** 与 **商户密钥（key）**。
3. 密钥放在自有服务端，不要下发到浏览器、小程序或 APP。
4. 若使用退款接口，需平台后台开启「商户后台自助退款」（`user_refund`）。
5. 若后台开启「域名白名单校验」，需先在商户后台授权 `notify_url` 所属域名。

## 签名（必读）

- 默认 **MD5**：参数排除 `sign`/`sign_type`、排除空值，按参数名升序拼成 `k=v&k2=v2`，末尾拼商户密钥，取 `md5`。
- 可选 **RSA-SHA256**：`sign_type=RSA`，商户用自身私钥对拼接串签名（SHA256 + base64）；商户公钥需录入平台。
- `keytype=1` 的商户**只能**使用 RSA。
- 所有签名接口必须传 `timestamp`（Unix 秒），与服务器时间偏差不得超过 **300 秒**。
- 平台响应会自动追加 `timestamp`、`sign_type=RSA`、`sign`（平台私钥签名），商户用平台公钥验签。

详见 `01-接入准备与签名.md`。

## 目录

1. 接入准备与签名
2. 下单接口 pay/submit
3. 下单接口 pay/create
4. 查询订单 pay/query
5. 申请退款 pay/refund
6. 查询退款 pay/refundquery
7. 关闭订单 pay/close
8. 异步回调 notify_url
9. 对账接口 merchant/info 与 merchant/orders
10. 交易查询 API（Bearer Key）
11. 错误码与安全

## 许可

本文档随包提供，可用于接入卡小铺开放接口。
