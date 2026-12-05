# XD-OP-14 结算与到账账号查询

> 本平台是收单外包服务机构，资金由持牌支付机构收付与结算，平台不触碰资金。

## 可查询的信息

`merchant/info` 返回与资金相关的商户状态（源码 `includes/lib/api/Merchant.php`）：

| 字段 | 说明 |
| --- | --- |
| `status` | 商户状态 |
| `pay_status` | 收款权限状态 |
| `settle_status` | 结算权限状态 |
| `money` | 商户余额 |
| `settle_type` | 结算方式 |
| `settle_account` / `settle_name` | 结算账户与户名 |
| `order_num` / `order_num_today` / `order_num_lastday` | 累计 / 今日 / 昨日成功订单数 |
| `order_money_today` / `order_money_lastday` | 今日 / 昨日成功金额 |

请求方式：`POST https://pay.ilinlink.com/api.php?s=merchant/info`，带 `pid` 与签名公共参数。

## 到账时效

支付成功后按约定结算，当前为**次日中午前到账（含节假日）**，无需手动提现。具体周期以后台「资金 / 结算」页与公告为准。

## 口径说明

- 平台按商户签约方案结算；**不提供多到账账号比例分配 / 轮流分配接口**。
- 若你的系统需要区分「店铺订单」与「通道交易明细」，分别用 `merchant/orders`（店铺侧）与交易查询 API（通道侧）拉取，不要混用 `trade_no` 字段含义（见第 10 篇）。
- 退款按原订单信息发起，退款状态用 `pay/refundquery` 核对。
