# cURL 示例

```bash
# JSON 下单（MD5 签名，sign 需按拼接串+key计算）
curl -X POST 'https://pay.ilinlink.com/api.php?s=pay/create' \
  -d 'pid=1000' -d 'out_trade_no=ORDER_001' \
  -d 'notify_url=https://your.domain/notify' \
  -d 'return_url=https://your.domain/return' \
  -d 'name=商品' -d 'money=9.90' -d 'method=jump' \
  -d 'timestamp=1764880000' -d 'sign=<MD5>'

# 查单
curl -X POST 'https://pay.ilinlink.com/api.php?s=pay/query' \
  -d 'pid=1000' -d 'out_trade_no=ORDER_001' \
  -d 'timestamp=1764880000' -d 'sign=<MD5>'

# Bearer 交易查询
curl -H "Authorization: Bearer $SHOP_API_KEY" \
  'https://pay.ilinlink.com/user/api_info.php?act=api&from=2026-12-01&to=2026-12-05'
```
