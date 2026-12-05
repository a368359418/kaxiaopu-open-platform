# XD-OP-06 收银页对接与终端能力矩阵

支付页由平台提供，你不需要也不应该自己仿制收银页。两种标准做法：

1. **跳转**：拿 `pay/create` 返回的 `{"type":"jump","url":"..."}` 让浏览器 302 过去；
2. **渲染**：按返回的 `qrcode` / `html` / `json` / `page` 结构自行呈现。

## method 与 device

`pay/create` 支持（源码 `includes/lib/api/Pay.php::create()`）：

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| `method` | `web` / `jump` / `jsapi` / `scan` | 支付方式；`method=jump` 固定返回 `{"type":"jump","url":"..."}` |
| `device` | `pc` / `mobile` / `qq` / `wechat` / `alipay` / `app`，默认 `pc` | `device=jump` 会强制 `method=jump`；`qq/wechat/alipay/app` 转为移动端场景 |
| `type` | 支付方式名称 | 留空跳到 `/cashier.php` 由买家自选 |
| `sub_openid` / `sub_appid` | — | 公众号/小程序场景买家标识 |
| `is_applet` | 0/1 | 是否小程序 |
| `auth_code` | — | 条码支付授权码 |

## 终端矩阵

| 终端 | 推荐接法 | 买家看到 |
| --- | --- | --- |
| 电脑网页 | `method=jump` 跳转平台收银页，或把平台给的二维码画在页面上 | 扫码付款 |
| 手机浏览器（微信外） | `device=mobile` + `method=jump` | H5 收银页 |
| 微信内浏览器 | `device=wechat` + `method=jsapi`，走平台桥接 | 调起微信支付；详见 [15-wechat-jsapi-setup.md](15-wechat-jsapi-setup.md) |
| App 内 | `device=app`，跳系统浏览器完成支付 | 不要在 App 内置 WebView 打开收银页 |
| 扫码枪 / 当面 | `method=scan` + `auth_code` | 条码支付 |

## 终态铁律

- 收银页打开、买家付完跳回、点击「我已完成支付」，**都不代表付款成功**；
- 唯一可信来源：**验过签的异步通知**，或 **`pay/query` 的查单结果**；
- 支付页由平台侧提供，品牌中立；不要在自研页面里复刻平台收银页的样子。
