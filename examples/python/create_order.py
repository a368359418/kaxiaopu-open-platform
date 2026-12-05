# -*- coding: utf-8 -*-
import os, time, requests
from sign import sign_md5

PID, KEY = os.environ.get('KXP_PID'), os.environ.get('KXP_KEY')
if not PID or not KEY:
    raise SystemExit('请先设置 KXP_PID 与 KXP_KEY 环境变量')

p = {
    'pid': PID, 'out_trade_no': 'ORDER_' + str(int(time.time())),
    'notify_url': 'https://your.domain/notify',
    'return_url': 'https://your.domain/return',
    'name': '测试商品', 'money': '9.90', 'method': 'jump',
    'timestamp': str(int(time.time())),
}
p['sign'] = sign_md5(p, KEY)
r = requests.post('https://pay.ilinlink.com/api.php?s=pay/create', data=p, timeout=15)
print(r.status_code, r.text)
