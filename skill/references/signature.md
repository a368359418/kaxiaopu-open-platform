# 签名规则

源码：`includes/lib/Payment.php::getSignContent()` / `makeSign()` / `verifySign()`

## 拼接串

```
排除：sign、sign_type、值为空(null/空串)的参数、数组类型参数
按参数名升序(ksort)
k1=v1&k2=v2&...   (去掉末尾 &)
```

## MD5

```
sign = md5(拼接串 + 商户key)
```

## RSA

```
sign_type = RSA
sign = base64( RSA-SHA256(拼接串, 商户私钥) )
商户公钥需录入平台；keytype=1 的商户只能用 RSA
```

## 时间戳

`ApiHelper::api_verify()`: `abs(time()-timestamp) > 300` 抛异常。

## 响应验签

平台对签名接口的响应追加 `timestamp`、`sign_type=RSA`、`sign`（平台私钥签）。商户用平台公钥按同一拼接规则验签。
