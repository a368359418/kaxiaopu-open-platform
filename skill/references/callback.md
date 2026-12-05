# 异步回调验签

支付成功后平台 GET 请求 `notify_url`。

## 字段

`pid`、`trade_no`、`out_trade_no`、`type`、`name`、`money`、`trade_status=TRADE_SUCCESS`、可选 `api_trade_no`/`buyer`/`param`、`timestamp`、`sign_type`、`sign`。

## 验签

1. 排除 `sign`/`sign_type`，过滤空值，按 key 升序拼 `k=v&` 去尾 `&`。
2. `sign_type=RSA` → 平台公钥验 `OPENSSL_ALGO_SHA256`；`MD5` → 商户 key 重算 md5。
3. 验签通过且 `trade_status=TRADE_SUCCESS` 才发货。

## 幂等

按 `out_trade_no`/`trade_no` 去重，重复回调直接返回 `success`。

## 响应

成功返回字符串 `success`（无其他内容），否则平台会重试。

## return_url

同步跳转仅供展示，不能作为发货依据。
