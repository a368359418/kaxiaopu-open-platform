# Node.js 示例

```js
import crypto from 'node:crypto';

function sign(params, key) {
  const src = Object.keys(params)
    .filter(k => k !== 'sign' && k !== 'sign_type' && params[k] !== '' && params[k] != null)
    .sort()
    .map(k => `${k}=${params[k]}`).join('&');
  return crypto.createHash('md5').update(src + key).digest('hex');
}

const params = {
  pid: 1000, out_trade_no: 'ORDER_001',
  notify_url: 'https://your.domain/notify',
  return_url: 'https://your.domain/return',
  name: '商品', money: '9.90',
  timestamp: String(Math.floor(Date.now() / 1000)),
};
params.sign = sign(params, process.env.KXP_KEY);

const body = new URLSearchParams(params);
const r = await fetch('https://pay.ilinlink.com/api.php?s=pay/create', {
  method: 'POST', body,
});
console.log(await r.json());
```
