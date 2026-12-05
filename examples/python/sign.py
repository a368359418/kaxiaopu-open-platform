# -*- coding: utf-8 -*-
"""卡小铺开放接口签名 - Python 3"""
import hashlib


def build_sign_string(params: dict) -> str:
    return '&'.join(
        f'{k}={params[k]}' for k in sorted(params)
        if k not in ('sign', 'sign_type') and params[k] not in ('', None)
    )


def sign_md5(params: dict, key: str) -> str:
    return hashlib.md5((build_sign_string(params) + key).encode('utf-8')).hexdigest()


if __name__ == '__main__':
    p = {'pid': 1000, 'name': '测试商品', 'money': '9.90', 'timestamp': '1764880000'}
    print('待签串:', build_sign_string(p) + 'your_key')
    print('MD5   :', sign_md5(p, 'your_key'))
