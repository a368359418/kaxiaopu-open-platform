# 05 退款接口 pay/refund

对已支付订单发起退款。**注意：此接口会真实动用资金，调用前须确保业务侧已核对订单与金额。**

- 地址：`https://pay.ilinlink.com/api.php?s=pay/refund`
- 方式：POST
- 源码：`includes/lib/api/Pay.php::refund()` → `\lib\Order::refund()`

## 前置条件

- 平台后台已开启「商户后台自助退款」（`conf.user_refund=1`）。未开启返回「管理员未开启商户后台自助退款」。
- 商户具备退款权限。
- 原订单为已支付状态且可退。

## 请求参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `pid` | 是 | 商户 ID |
| `trade_no` | 二选一 | 平台交易单号 |
| `out_trade_no` | 二选一 | 商户订单号（内部换算为 trade_no） |
| `money` | 否 | 退款金额；留空按可退金额 |
| `out_refund_no` | 否 | 商户退款单号，>5 字符时启用幂等 |
| `sign` / `sign_type` / `timestamp` | 是 | 见《01》 |

## 幂等

传 `out_refund_no` 时：

- 若已存在同号且状态为成功，直接返回原退款结果，不重复退款；
- 若已存在同号且状态为处理中，复用原退款单号继续处理。

## 返回

成功（`code=0`）：

```json
{
  "code": 0,
  "refund_no": "<平台退款单号>",
  "out_refund_no": "<商户退款单号>",
  "trade_no": "<平台交易单号>",
  "uid": 1000,
  "money": "9.90",
  "msg": "退款成功！退款金额¥9.90"
}
```

失败返回 `code` 非 0 与 `msg`。

## 风险提示

- 退款真实退款到买家原支付渠道，不可撤销。
- 建议业务侧先调用 `pay/query` 核对 `status` 与 `refundmoney`，再决定退款金额。
- 商户退款单号请自行保证唯一，避免重复提交。

# 06 查询退款 pay/refundquery

- 地址：`https://pay.ilinlink.com/api.php?s=pay/refundquery`
- 方式：POST
- 源码：`includes/lib/api/Pay.php::refundquery()`

## 前置条件

同退款接口：需后台开启 `user_refund`。

## 请求参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `pid` | 是 | 商户 ID |
| `refund_no` | 二选一 | 平台退款单号 |
| `out_refund_no` | 二选一 | 商户退款单号 |
| `sign` / `sign_type` / `timestamp` | 是 | 见《01》 |

查询严格限定在本商户范围内（按 `uid=pid` 过滤）。

## 返回字段

成功（`code=0`）：

| 字段 | 说明 |
| --- | --- |
| `refund_no` / `out_refund_no` | 平台/商户退款单号 |
| `trade_no` / `out_trade_no` | 原订单号 |
| `uid` | 商户 ID |
| `money` | 退款金额 |
| `reducemoney` | 实际扣减金额 |
| `status` | 退款状态 |
| `addtime` / `endtime` | 申请/完成时间 |

退款记录不存在抛「退款记录不存在」。

# 07 关闭订单 pay/close

关闭尚未支付的订单，关闭后买家无法继续付款。

- 地址：`https://pay.ilinlink.com/api.php?s=pay/close`
- 方式：POST
- 源码：`includes/lib/api/Pay.php::close()` → `\lib\Order::close()`

## 请求参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `pid` | 是 | 商户 ID |
| `trade_no` | 二选一 | 平台交易单号 |
| `out_trade_no` | 二选一 | 商户订单号 |
| `sign` / `sign_type` / `timestamp` | 是 | 见《01》 |

## 返回

成功时 `code=0` 且 `msg=订单关闭成功`；否则返回对应错误码。

## 使用场景

- 订单超时未支付，业务侧自动关单释放库存
- 买家主动取消订单

已支付订单不应调用关单；调用前建议先 `pay/query` 确认 `status=0`。

# 09 对账接口 merchant/info 与 merchant/orders

- 地址：`https://pay.ilinlink.com/api.php?s=merchant/info`、`?s=merchant/orders`
- 方式：POST
- 源码：`includes/lib/api/Merchant.php`

## merchant/info 商户信息

请求参数：`pid` + 签名公共参数。

返回（空值字段会被过滤）：

| 字段 | 说明 |
| --- | --- |
| `code` | `0` 成功 |
| `pid` | 商户 ID |
| `status` | 商户状态 |
| `pay_status` | 收款权限状态 |
| `settle_status` | 结算权限状态 |
| `money` | 商户余额 |
| `settle_type` | 结算方式 |
| `settle_account` / `settle_name` | 结算账户与户名 |
| `order_num` | 累计订单数 |
| `order_num_today` / `order_num_lastday` | 今日/昨日成功订单数 |
| `order_money_today` / `order_money_lastday` | 今日/昨日成功金额 |

## merchant/orders 订单列表

请求参数：

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `pid` | 是 | 商户 ID |
| `limit` | 否 | 每页条数，默认 10，最大 50 |
| `offset` | 否 | 偏移量，默认 0 |
| `status` | 否 | 按订单状态筛选 |
| `sign` / `sign_type` / `timestamp` | 是 | 见《01》 |

返回：

```json
{"code":0,"data":[
  {"trade_no":"...","out_trade_no":"...","api_trade_no":"...","type":"微信",
   "pid":1000,"addtime":"...","endtime":"...","name":"...","money":"9.90",
   "param":"...","buyer":"...","clientip":"...","status":1,"refundmoney":"0.00"}
]}
```

按 `trade_no` 倒序；`limit` 超过 50 自动截断为 50。

## 对账建议

1. 每日拉取 `merchant/orders`（`limit=50` + `offset` 翻页）落库。
2. 与自有订单系统按 `out_trade_no` 比对，找出金额/状态差异。
3. 差异订单用 `pay/query` 单笔复核；退款用 `pay/refundquery` 核对。
4. 商户后台另有「交易查询 API」（Bearer Key，见第 10 篇），适合只读财务对账。

# 10 交易查询 API（Bearer Key）

这是平台另一套**只读**查单接口，位于商户后台，使用 Bearer Key 鉴权，适合 ERP/财务系统定期拉取。

- 地址：`https://pay.ilinlink.com/user/api_info.php?act=api`
- 方式：GET
- 源码：`user/api_info.php`

## 鉴权

请求头：

```
Authorization: Bearer <YOUR_API_KEY>
```

Key 在商户后台「交易查询 API → Key 管理」创建，明文只展示一次；服务端存 `key_hash`（SHA256）。可设置来源 IP 白名单（每行一个 IP/CIDR，最多 10 条）。

## 请求参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `from` | 否 | 起始日期（北京自然日 YYYY-MM-DD），默认近 7 天 |
| `to` | 否 | 结束日期，默认今天；跨度超 31 天自动截为 30 天 |
| `limit` | 否 | 每页条数，1–100，默认 20 |
| `cursor` | 否 | 游标偏移，默认 0 |
| `order_id` | 否 | 按本店订单号精确查单笔 |

## 返回

```json
{"object":"list","data":[
  {"id":"订单号","goods_name":"商品名称","qty":1,"total_price":"9.90",
   "pay_amount":"9.90","status":"paid","pay_type":"微信",
   "trade_no":"渠道单号","contact":"买家联系方式","addtime":"2026-12-05 12:00:00"}
],"has_more":false,"next_cursor":null}
```

字段：`status` 为 `paid` / `pending` / `refunded`；`trade_no` 为渠道支付单号（与 `api.php` 里的 `trade_no` 含义不同，注意区分）。

## 错误码

| HTTP | error | 说明 |
| --- | --- | --- |
| 401 | `invalid_api_key` | Key 不存在、已吊销或 Bearer 格式错误 |
| 400 | `invalid_date` | 日期格式不是 YYYY-MM-DD |

## 示例

```bash
curl -H "Authorization: Bearer $SHOP_API_KEY" \
  "https://pay.ilinlink.com/user/api_info.php?act=api&from=2026-12-01&to=2026-12-05&limit=20"
```

## 写能力说明

该页面代码预留了写能力 scope（退款/投诉处理/资料变更/收款单），默认关闭，需平台开通并在后台显式授权。当前已上线可用的是只读交易查询；写操作请使用 `api.php?s=pay/refund` 等接口。
