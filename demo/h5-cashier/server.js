// 本地收银演示：回环 + 假数据，零外部依赖
const http = require('http');
const crypto = require('crypto');

const state = { orders: new Map(), refunds: new Map(), events: [] };
const sign = (p, key) => crypto.createHash('md5').update(
  Object.keys(p).filter(k => p[k] !== '' && p[k] != null).sort().map(k => `${k}=${p[k]}`).join('&') + key
).digest('hex');

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body, null, 2));
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const p = Object.fromEntries(u.searchParams);
  if (u.pathname === '/create') {
    const no = p.out_trade_no || 'DEMO' + Date.now();
    const order = { ...p, out_trade_no: no, trade_no: 'T' + Date.now(), status: 0, refundmoney: '0.00' };
    state.orders.set(no, order);
    state.events.push({ event: 'order.created', out_trade_no: no });
    return json(res, 200, { code: 0, type: 'jump', url: `/cashier?trade_no=${order.trade_no}`, _demo: true });
  }
  if (u.pathname === '/query') {
    const o = state.orders.get(p.out_trade_no);
    return json(res, 200, o ? { code: 0, ...o } : { code: -1, msg: '订单号不存在' });
  }
  if (u.pathname === '/pay') { // 演示：模拟支付成功，仅本地
    const o = [...state.orders.values()].find(x => x.trade_no === p.trade_no);
    if (!o) return json(res, 404, { code: -1, msg: '订单号不存在' });
    o.status = 1;
    state.events.push({ event: 'TRADE_SUCCESS', out_trade_no: o.out_trade_no, trade_status: 'TRADE_SUCCESS' });
    return json(res, 200, { code: 0, msg: '演示支付成功', trade_status: 'TRADE_SUCCESS' });
  }
  if (u.pathname === '/close') {
    const o = state.orders.get(p.out_trade_no);
    if (!o) return json(res, 404, { code: -1, msg: '订单号不存在' });
    if (o.status === 1) return json(res, 400, { code: -1, msg: '已支付订单不能关闭' });
    o.status = -1; return json(res, 200, { code: 0, msg: '订单关闭成功' });
  }
  if (u.pathname === '/refund') {
    const o = state.orders.get(p.out_trade_no);
    if (!o || o.status !== 1) return json(res, 400, { code: -1, msg: '订单不可退' });
    const rn = p.out_refund_no || 'R' + Date.now();
    state.refunds.set(rn, { refund_no: rn, out_refund_no: rn, money: o.money, status: 1 });
    o.refundmoney = o.money;
    return json(res, 200, { code: 0, ...state.refunds.get(rn), msg: '退款成功（演示）' });
  }
  if (u.pathname === '/events') return json(res, 200, { data: state.events });
  if (u.pathname === '/cashier') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><meta charset="utf-8"><title>演示收银页</title>
      <h1>演示 · 平台收银页</h1><p>本页二维码不可扫，数据均为演示值。</p>
      <p>订单：<code>${p.trade_no || ''}</code></p>
      <a href="/pay?trade_no=${p.trade_no || ''}">模拟支付成功</a>`);
  }
  json(res, 404, { code: -5, msg: '路由错误' });
});

if (require.main === module) {
  const port = process.env.PORT || 8791;
  server.listen(port, '127.0.0.1', () => {
    console.log(`卡小铺本地演示已启动: http://127.0.0.1:${port}/cashier?trade_no=DEMO`);
    console.log('端点: /create /query /pay /close /refund /events');
  });
}
module.exports = { server, sign, state };
