# XD-OP-12 凭证与密钥管理

## 三类凭证

| 凭证 | 用途 | 存放 |
| --- | --- | --- |
| `pid` + `key` | `api.php?s=` 系列签名 | 服务端环境变量 / 配置中心 |
| RSA 私钥 + 平台公钥 | `sign_type=RSA` 签名与响应验签 | 私钥服务端；平台公钥公开 |
| Bearer Key | 交易查询 API（只读） | 服务端；明文只展示一次，服务端存 SHA256 |

## 规则

- `md5(拼接串 + key)` 的拼接串不含 `sign`/`sign_type`、不含空值，按 key 升序；
- `keytype=1` 的商户只接受 RSA；平台侧 `openssl_verify($signStr, base64_decode($sign), $pubkey, OPENSSL_ALGO_SHA256)`；
- 平台响应追加 `timestamp` / `sign_type=RSA` / `sign`，商户用平台公钥验签并检查时间戳；
- Bearer Key 可绑来源 IP 白名单（IPv4 与 CIDR，最多 10 条），留空不限制；有效期 `expiretime` 为空表示长期有效；scopes 需含 `read`。

## 轮换

- 商户可自行更换自己的签名密钥；更换时新旧密钥并存一段时间，按 `kid` 选择验签公钥；
- 平台换钥会发布新 `kid` 与新公钥，宽限窗最长 72 小时；
- 紧急吊销立即生效，不受宽限窗影响；
- Bearer Key 吊销后旧 Key 立即返回 `401 invalid_api_key`。

## 风控

来源 IP 白名单、QPM（每 Key 每分钟默认 60 次）、有效期与 scopes 由 `ApiGuard` 统一校验，超限写 `pre_api_rate` / `pre_risk` 留痕，60 秒去重防刷库。
