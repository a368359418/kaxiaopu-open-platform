# XD-OP-11 上线检查清单（Go-Live Checklist）

上线前逐条核对，任一未过不要切生产流量。

## 凭证与配置

- [ ] `pid` / `key`（或 RSA 私钥、公钥）已从商户后台取得，且只在服务端；
- [ ] `keytype=1` 商户已切 `sign_type=RSA`；
- [ ] 服务器 NTP 已校准，`timestamp` 偏差 < 300 秒；
- [ ] `notify_url` / `return_url` 为 HTTPS 公网可达地址；若开启域名白名单，已在后台授权；
- [ ] 需要退款的，后台已开启 `user_refund`。

## 签名与解析

- [ ] 用 `examples/` golden 向量对照过拼串（ksort + 去空值 + 去尾 `&`）；
- [ ] 响应的 `timestamp`/`sign_type=RSA`/`sign` 已验签；
- [ ] 回调验签按 `sign_type` 分支处理（RSA 用平台公钥，MD5 用商户 key）。

## 订单语义

- [ ] 付款成功只认验签通知或 `pay/query`，不认页面跳转；
- [ ] 下单 `out_trade_no` 唯一，退款 `out_refund_no` 唯一；
- [ ] 回调按 `out_trade_no` / `trade_no` 幂等，成功后返回字符串 `success`；
- [ ] 收到 `UNKNOWN` / `409` 时走查单收敛，不重建单、不重发退款。

## 资金与合规

- [ ] 不写死费率与限额，以每单 `feeProjection` 与后台为准；
- [ ] 到账账户、结算方式用 `merchant/info` 核对过；
- [ ] 一单小额真实订单跑通：下单 → 通知 → 查单三项全过。

> 沙箱应用需平台审批开通，只做本地模拟支付 / 退款 / 回调，不产生真实资金，也不验证生产权限、定价与通道能力。**沙箱跑通不等于资金链通。**
