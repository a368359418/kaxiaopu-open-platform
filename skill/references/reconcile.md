# 对账

## merchant/info

POST `?s=merchant/info` + 签名。返回商户状态、结算方式、余额、今日/昨日订单数与金额。

## merchant/orders

POST `?s=merchant/orders`，`limit`(≤50)、`offset`、`status`(可选) + 签名。按 trade_no 倒序返回订单列表。

## Bearer 交易查询

GET `https://pay.ilinlink.com/user/api_info.php?act=api`
Header: `Authorization: Bearer <KEY>`
参数：`from`/`to`(北京自然日，≤31天)、`limit`(≤100)、`cursor`、`order_id`。
返回 `object=list`、`data[]`、`has_more`、`next_cursor`。
错误：401 invalid_api_key、400 invalid_date。

Key 在后台创建，明文只显一次，可绑 IP 白名单(≤10条)。默认只读；写能力需平台开通。
