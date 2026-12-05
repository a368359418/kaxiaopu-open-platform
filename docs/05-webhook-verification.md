# 08 异步回调 notify_url

下单时传入 `notify_url`，订单支付成功后平台服务器主动向该地址回传结果。这是确认支付成功的**权威依据**。

源码依据：`includes/functions.php::creat_callback()`

## 回传方式

HTTP GET，参数拼在 URL 查询串上；若 `notify_url` 已带 `?` 则追加 `&`。

## 回传字段

| 字段 | 说明 |
| --- | --- |
| `pid` | 商户 ID |
| `trade_no` | 平台交易单号 |
| `out_trade_no` | 商户订单号 |
| `type` | 支付方式名称 |
| `name` | 商品名称（后台可配置为固定值 `product`） |
| `money` | 支付金额（float） |
| `trade_status` | 固定 `TRADE_SUCCESS` |
| `api_trade_no` | 上游渠道单号（有值时） |
| `buyer` | 买家账号（有值时） |
| `param` | 下单时传入的自定义参数 |
| `timestamp` | 回传时间（API 下单时） |
| `sign_type` | `RSA`（API 下单）或 `MD5`（旧版下单） |
| `sign` | 签名值 |

## 验签（必须）

1. 排除 `sign`、`sign_type`，过滤空值，按参数名升序拼 `k=v&` 并去掉末尾 `&`。
2. `sign_type=RSA`：用**平台公钥**对拼接串做 `openssl_verify(..., OPENSSL_ALGO_SHA256)`。
3. `sign_type=MD5`：用该商户 `key` 重算 `md5(拼接串 + key)` 比对。

**只有验签通过且 `trade_status=TRADE_SUCCESS` 才能把订单标记为已支付。**

## 幂等处理

同一订单可能收到多次回调（网络重试）。商户侧必须按 `out_trade_no` 或 `trade_no` 做幂等：已处理过的订单直接返回成功，不重复发货/入账。

## 响应约定

商户处理成功后返回字符串 `success`（不带其他内容），平台据此停止重推；返回其他内容或超时，平台会按策略重试。

## 同步跳转 return_url

支付完成后浏览器也会跳转到 `return_url`，携带类似参数。同步跳转**仅用于页面展示**，不能作为发货依据——买家可伪造，务必以异步回调或 `pay/query` 结果为准。
