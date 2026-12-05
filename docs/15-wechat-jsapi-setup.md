# XD-OP-15 微信支付开通与拉起

## 开通

- 微信渠道开通**无成交天数门槛（0 天）**；保证金 50 起即可开启支付（支付宝 ¥50、微信 ¥168），开通后 48 小时内 0 保证金也可先上架售卖。
- 微信渠道开通与实名仅北京时间 08:00–18:00，达标立即自动审批，不需要填表或提交自有公众号 appid / 密钥 / 授权目录。
- 公众号 appid 与支付授权目录由**平台统一配置**并读回。

## 拉起

微信 JSAPI **仅限微信内浏览器**。两种形态：

### 形态 A：平台桥接（推荐，不传 subOpenid）

下单时 `device=wechat`、`method=jsapi`，响应 `payUrl` 指向平台收银页，由平台代完成公众号 OAuth 与 JSAPI 拉起。你的系统不需要持有买家在平台公众号下的 `subOpenid`。

```bash
curl -X POST 'https://pay.ilinlink.com/api.php?s=pay/create' \
  -d 'pid=1000' -d 'out_trade_no=ORDER_001' \
  -d 'notify_url=https://your.domain/notify' \
  -d 'return_url=https://your.domain/return' \
  -d 'name=商品' -d 'money=9.90' \
  -d 'device=wechat' -d 'method=jsapi' \
  -d 'timestamp=1764880000' -d 'sign=<MD5>'
```

### 形态 B：自管（传 sub_openid / sub_appid）

取买家在平台公众号下的 `subOpenid`，下单时传 `sub_openid` 与 `sub_appid`，响应返回 `jsapiParams`，由你的页面自行调起。

## 边界

- 微信外手机浏览器与商家 App 内**没有**「直接拉起」形态；请跳系统浏览器走 H5 收银页。
- 通道未放行时下单返回对应业务错误（如 `422 OPEN_API_CHANNEL_UNAVAILABLE` 类），属正常可预期拒绝，不要反复重试——等通道放行后再接。
- 付款成功判定不变：只认验签通知或 `pay/query`，JSAPI 调起成功不代表支付成功。
