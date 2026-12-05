# XD-OP-04 错误码与排障

## 通用错误码（`api.php?s=` 系列）

由 `ApiHelper` / `echojsonmsg` 输出：

| code | 含义 | 常见原因 |
| --- | --- | --- |
| `0` | 成功 | — |
| `-1` | 业务错误 | 参数格式错误、订单不存在、通道不可用、支付参数有变化 |
| `-3` | 鉴权失败 | 商户不存在、密钥错误、签名校验失败、商户被封禁 |
| `-4` | 参数缺失 | 未传 `pid`、订单号为空、时间戳为空 |
| `-5` | 路由错误 | `s` 格式错误或接口方法不存在 |

`pay/submit` 为页面输出，错误以页面提示（sysmsg）形式展示。
交易查询 API（Bearer）使用 HTTP 状态码 + `error` 字段，见 [第 10 篇](10-changelog.md) 之外的 [08-refund-and-reconciliation.md](08-refund-and-reconciliation.md)。

## 常见报错速查

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 「时间戳字段不正确，请检查服务器时间」 | 服务器时间与标准时间偏差 > 300 秒 | 校准 NTP |
| 「该商户只能使用 RSA 签名类型」 | 商户 `keytype=1` | 改 `sign_type=RSA`，用私钥签名并上传公钥 |
| 「签名校验失败」/`-3` | 拼接串规则不一致、密钥错、参数被 URL 编码后重排 | 用 `examples/` 的 golden 对照，确认 ksort + 去空值 + 去尾 `&` |
| 「域名没过白」 | 后台开启 `pay_domain_forbid`，`notify_url` 域名未授权 | 到商户后台授权该域名 |
| 「管理员未开启商户后台自助退款」 | `conf.user_refund=0` | 由平台后台开启后再调 `pay/refund` |
| 「支付参数有变化，请更换订单号重新发起支付」 | 同 `out_trade_no` 10 天内重复但金额/名称/回调/param 不一致 | 换新的商户单号 |
| 收不到回调 | `notify_url` 外网不可达、未返回 `success`、验签未通过 | 用 `pay/query` 补查，并核对回调地址 |
| `UNKNOWN` 类中间态 | 渠道状态未收敛 | 不要立即判失败、不要重复下单、不要重发退款；等通知或查单收敛 |

## 频控与配额

- 签名接口时间戳窗口 ±300 秒。
- `merchant/orders`、`api.php?act=query/settle/orders` 的 `limit` 最大 50。
- 交易查询 API `limit` 最大 100，日期跨度最长 31 天；Key 每分钟默认 60 次（超限时 `rate_limit_exceeded`）。

## 申诉与反馈

文档与接口行为不一致、或示例代码有问题，请提 Issue；我们在后续版本修正并记入 [releases/release-notes.json](../releases/release-notes.json)。
