# 签名示例

四语言示例都实现**同一条规则**：参数排除 `sign` / `sign_type` 与空值 → 按 key 升序 → 拼 `k=v&` 去尾 `&` → 末尾拼商户 key → `md5`。

| 目录 | 语言 | 文件 |
| --- | --- | --- |
| `node/` | Node.js（零依赖） | `sign.js`、`create-order.js`、`package.json` |
| `java/` | Java 8+（零依赖） | `SignDemo.java` |
| `php/` | PHP 7+ | `sign.php`、`create_order.php` |
| `python/` | Python 3 | `sign.py`、`create_order.py` |
| `webhook-node/` | Node.js 回调验签 | `verify.js` |

## Golden 向量（自检用）

```text
参数：pid=1000, name=测试商品, money=9.90, timestamp=1764880000
key：  your_key
升序拼接串：money=9.90&name=测试商品&pid=1000&timestamp=1764880000
待签串：money=9.90&name=测试商品&pid=1000&timestamp=1764880000your_key
MD5(sign)：40334fe11e53e58f64398d1ea1354321
```

> Golden 值由 Node 与 Python 示例交叉验证一致；四语言输出必须等于上面这个 MD5。中文按 UTF-8 字节参与 md5。可用 `node examples/node/sign.js` 或 `python examples/python/sign.py` 本地复核。

## 用法

```bash
# Node.js
cd examples/node && node sign.js && node create-order.js

# Python
pip install requests && python examples/python/create_order.py

# PHP
php examples/php/create_order.php

# Java
javac examples/java/SignDemo.java && java -cp examples/java SignDemo
```

生产环境把 `pid` / `key` 放环境变量：`KXP_PID`、`KXP_KEY`。**不要把密钥写进代码或提交到仓库。**
