# 售后：退款/查退款/关单

## pay/refund

POST `?s=pay/refund`。需后台开启 `user_refund`。

参数：`pid`、`trade_no` 或 `out_trade_no`、`money`(可选)、`out_refund_no`(可选，>5字符启用幂等)、签名。

成功返回 `code=0`、`refund_no`、`out_refund_no`、`trade_no`、`money`。

**退款真实动用资金，调用前必须核对订单与金额，业务侧应有复核流程。**

## pay/refundquery

POST `?s=pay/refundquery`，传 `refund_no` 或 `out_refund_no`，返回退款状态、金额、扣减额、时间。

## pay/close

POST `?s=pay/close`，传 `trade_no` 或 `out_trade_no`，关闭未支付订单。成功 `code=0`。
