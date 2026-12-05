# 下单与查单

## pay/create（推荐）

POST `https://pay.ilinlink.com/api.php?s=pay/create`

必填：`pid`、`out_trade_no`、`notify_url`、`return_url`、`name`、`money`、签名参数。
可选：`type`(支付方式)、`method`(web/jump/jsapi/scan)、`device`(pc/mobile/qq/wechat/alipay/app)、`param`、`clientip`、`channel_id`、`sub_openid`、`sub_appid`、`is_applet`、`auth_code`。

`method=jump` 返回 `{"type":"jump","url":"..."}`；其他返回插件结构（`qrcode`/`html`/`json`/`page`）。

## pay/submit

GET/POST `?s=pay/submit`，参数同上（无 method/device）。输出支付页面/跳转脚本，不做 JSON。

## 幂等

同 `pid+out_trade_no` 10 天内重复：金额/名称/回调地址/param 一致 → 返回原单；不一致 → 报错要求换单号。

## pay/query

POST `?s=pay/query`，传 `trade_no` 或 `out_trade_no`，返回订单状态、金额、退款额、渠道单号等。
