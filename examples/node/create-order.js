// 用真实签名下一笔 pay/create 订单
const { signMD5 } = require('./sign');

const PID = process.env.KXP_PID;
const KEY = process.env.KXP_KEY;
if (!PID || !KEY) { console.error('请先设置 KXP_PID 与 KXP_KEY 环境变量'); process.exit(1); }

const params = {
  pid: PID,
  out_trade_no: 'ORDER_' + Date.now(),
  notify_url: 'https://your.domain/notify',
  return_url: 'https://your.domain/return',
  name: '测试商品',
  money: '9.90',
  method: 'jump',
  timestamp: String(Math.floor(Date.now() / 1000)),
};
params.sign = signMD5(params, KEY);

const body = new URLSearchParams(params);
const url = 'https://pay.ilinlink.com/api.php?s=pay/create';
fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
  .then(r => r.json())
  .then(j => {
    if (j.sign) {
      const { verifyRSAResponse } = require('./sign');
      const copy = { ...j }; delete copy.sign; delete copy.sign_type;
      console.log('响应验签:', verifyRSAResponse(copy, j.sign, process.env.KXP_PUBLIC_KEY || ''));
    }
    console.log(JSON.stringify(j, null, 2));
  })
  .catch(e => { console.error(e); process.exit(1); });
