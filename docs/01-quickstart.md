# XD-OP-01 快速开始：5 分钟跑通首单

> 面向已有自有系统的开发者。读完这篇你能完成：拿到凭证 → 用真实签名下一笔单 → 收到异步通知 → 查单确认。
> 接口为**单入口形式**：所有请求发往 `https://pay.ilinlink.com/api.php`，用 `s` 参数指定方法。

## 1. 前置条件

1. 在卡小铺注册商户并完成商户进件、开通收款权限（`pre_user.pay=1`）。
2. 在商户后台「支付接口」页取到 **商户 ID（pid）** 与 **商户密钥（key）**。
3. 密钥只放你自己的服务端，不下发浏览器、小程序、APP，不进公开仓库。

## 2. 签名（最关键的一步）

所有参数（含 `pid`、`timestamp`）排除 `sign`、`sign_type` 与空值后，按参数名**升序**拼成 `k=v&k2=v2`，去掉末尾 `&`，末尾再拼商户密钥：

```text
待签串 = ksort(params) 拼 k=v& 去尾& 
sign   = md5(待签串 + key)      # 默认 MD5
```

`timestamp` 是 Unix 秒，与你服务器时间偏差不得超过 **300 秒**（源码 `ApiHelper::api_verify()`）。
若商户 `keytype=1`，只能用 RSA：`sign_type=RSA`，用你的私钥做 SHA256withRSA 后 base64。

四语言可直接用的实现见 `examples/`，拼出来的串完全一样。

## 3. 下第一笔单（pay/create）

```bash
curl -X POST 'https://pay.ilinlink.com/api.php?s=pay/create' \
  -d 'pid=1000' \
  -d 'out_trade_no=ORDER_202612050001' \
  -d 'notify_url=https://your.domain/notify' \
  -d 'return_url=https://your.domain/return' \
  -d 'name=测试商品' \
  -d 'money=9.90' \
  -d 'method=jump' \
  -d 'timestamp=1764880000' \
  -d 'sign=<按拼接串+key计算的MD5>'
```

`method=jump` 返回：

```json
{"type":"jump","url":"https://pay.ilinlink.com/pay/submit/<trade_no>/","timestamp":"...","sign_type":"RSA","sign":"..."}
```

把 `url` 给买家浏览器打开即可。同一 `pid + out_trade_no` 10 天内重复提交且金额/名称/回调一致 → 返回原订单，不会建两笔。

## 4. 接异步通知（notify_url）

买家付成功后，平台服务器 GET 你的 `notify_url`。**只有验签通过的异步通知、或 `pay/query` 的结果才算付款成功**——收银页打开、买家跳回、点「已完成」都不算。

1. 排除 `sign`/`sign_type`、过滤空值、按 key 升序拼串；
2. `sign_type=RSA` 用平台公钥验 `OPENSSL_ALGO_SHA256`，`MD5` 用你的 `key` 重算 md5；
3. `trade_status=TRADE_SUCCESS` 且验签通过 → 按 `out_trade_no` 幂等落账；
4. 返回字符串 `success`（不要带其他内容），否则平台会重试。

详见 [05-webhook-verification.md](05-webhook-verification.md)。

## 5. 查单核对

```bash
curl -X POST 'https://pay.ilinlink.com/api.php?s=pay/query' \
  -d 'pid=1000' -d 'out_trade_no=ORDER_202612050001' \
  -d 'timestamp=1764880000' -d 'sign=<MD5>'
```

## 6. 上线前

- 用一笔小额真实订单跑通：下单 → 通知 → 查单三项；
- 逐条过 [11-go-live-checklist.md](11-go-live-checklist.md)；
- 密钥、回调验签、幂等三件事一次都不能省。
