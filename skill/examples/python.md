# Python 示例

```python
import time, hashlib, requests

PID, KEY = 1000, 'your_key'
BASE = 'https://pay.ilinlink.com/api.php'

def sign(params, key):
    src = '&'.join(f'{k}={params[k]}' for k in sorted(params)
                   if k not in ('sign','sign_type') and params[k] not in ('', None))
    return hashlib.md5((src + key).encode()).hexdigest()

def call(s, **kw):
    p = {'pid': PID, 'timestamp': str(int(time.time())), **kw}
    p['sign'] = sign(p, KEY)
    return requests.post(f'{BASE}?s={s}', data=p).json()

print(call('pay/create',
           out_trade_no='ORDER_001',
           notify_url='https://your.domain/notify',
           return_url='https://your.domain/return',
           name='商品', money='9.90', method='jump'))
print(call('pay/query', out_trade_no='ORDER_001'))
```
