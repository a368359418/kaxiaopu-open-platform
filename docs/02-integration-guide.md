# 01 接入准备与签名

## 1. 获取商户凭证

登录商户后台 → 支付接口配置，取到：

- `pid`：商户 ID（数字）
- `key`：商户密钥（MD5 签名用；RSA 商户另需上传公钥）

密钥属于敏感凭证，只放在自有服务端环境变量或配置中心。

## 2. 公共请求参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `pid` | 是 | 商户 ID |
| `sign` | 是（免签接口除外） | 签名值 |
| `sign_type` | 否 | `MD5`（默认）或 `RSA` |
| `timestamp` | 签名接口必填 | Unix 时间戳（秒），偏差 ≤ 300 秒 |

所有业务参数与公共参数一起参与签名。

## 3. 待签名字符串生成规则

源码依据：`includes/lib/Payment.php::getSignContent()`

1. 把所有参与签名的参数放入数组（含 `pid`、`timestamp`，**不含** `sign` 与 `sign_type`）。
2. 丢弃值为 `null` 或空字符串的参数，丢弃数组类型参数。
3. 按参数名 `ksort` 升序排列。
4. 依次拼接为 `key=value&`，去掉末尾的 `&`。

伪代码：

```text
ksort(params)
str = ""
for k, v in params:
    if v is empty or k in ("sign","sign_type"): continue
    str += k + "=" + v + "&"
str = str[:-1]
```

## 4. MD5 签名

```python
import hashlib
def sign_md5(params, key):
    src = "&".join(f"{k}={params[k]}" for k in sorted(params)
                   if params[k] not in ("", None) and k not in ("sign", "sign_type"))
    return hashlib.md5((src + key).encode()).hexdigest()
```

平台校验：`Payment::verifySign()` 用同样的规则重算并比对。签名不一致返回 `-3 签名校验失败`。

## 5. RSA 签名

- `sign_type=RSA`
- 商户用自身私钥对同一拼接串做 `SHA256withRSA`，结果 `base64` 后作为 `sign`
- 商户公钥须在平台后台录入（`pre_user.publickey`）
- `keytype=1` 的商户只接受 RSA；传 MD5 会报「该商户只能使用 RSA 签名类型」

平台侧校验源码：`openssl_verify($signStr, base64_decode($sign), $pubkey, OPENSSL_ALGO_SHA256)`。

## 6. 响应验签

除 `pay/submit`（返回页面/跳转）外，签名类接口响应由框架自动追加：

| 字段 | 说明 |
| --- | --- |
| `timestamp` | 平台响应时间 |
| `sign_type` | 固定 `RSA` |
| `sign` | 平台私钥对响应体签名 |

商户应取平台公钥验签，并检查 `timestamp` 防止重放。验签源码同样为 `Payment::getSignContent()` + `OPENSSL_ALGO_SHA256`。

## 7. 时间戳与防重放

`ApiHelper::api_verify()`：

```
if abs(time() - timestamp) > 300: throw("时间戳字段不正确，请检查服务器时间")
```

请确保自有服务器与标准时间同步（NTP）。

## 8. 安全建议

- 密钥只放服务端，禁止出现在前端代码、公开仓库、日志。
- 所有接口走 HTTPS。
- 商户单号 `out_trade_no` 使用自有系统生成的唯一值，便于幂等与对账。
- 异步回调必须验签后再更新订单状态（见第 8 篇）。
