# 异步回调验签

平台在支付成功后 GET 你的 `notify_url`。**只有验签通过且 `trade_status=TRADE_SUCCESS` 才能把订单标记为已支付。**

流程：

1. 排除 `sign` / `sign_type`，过滤空值，按 key 升序拼 `k=v&` 去尾 `&`；
2. `sign_type=RSA` 用**平台公钥**验 `RSA-SHA256`；`sign_type=MD5` 用该商户 `key` 重算 `md5(拼接串 + key)`；
3. 按 `out_trade_no` / `trade_no` 幂等落账（重复回调直接返回 `success`）；
4. 返回字符串 `success`，不要带其他内容；
5. 同步跳转 `return_url` 只用于页面展示，不能作为发货依据。
