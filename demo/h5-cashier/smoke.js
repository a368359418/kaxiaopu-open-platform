// 冒烟自检：起本地服务，走完整链 + 负向用例，全通过打印 [OK]
const { server, state } = require('./server');
const BASE = 'http://127.0.0.1:8792';

async function call(path, params = {}) {
  const u = new URL(BASE + path);
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u); return r.json();
}
function assert(cond, msg) { if (!cond) throw new Error('FAIL: ' + msg); console.log('[OK]', msg); }

server.listen(8792, '127.0.0.1', async () => {
  try {
    const c = await call('/create', { out_trade_no: 'SMOKE001', money: '10.00', name: '演示商品' });
    assert(c.code === 0 && c.type === 'jump', '下单返回 jump');
    assert((await call('/query', { out_trade_no: 'SMOKE001' })).status === 0, '新单待支付');
    const pay = await call('/pay', { trade_no: c.url.split('=')[1] });
    assert(pay.trade_status === 'TRADE_SUCCESS', '模拟支付成功');
    assert((await call('/query', { out_trade_no: 'SMOKE001' })).status === 1, '查单已支付');
    assert((await call('/close', { out_trade_no: 'SMOKE001' })).code !== 0, '负向：已支付单关单被拒');
    const rf = await call('/refund', { out_trade_no: 'SMOKE001', out_refund_no: 'RS001' });
    assert(rf.code === 0, '退款成功');
    assert((await call('/refund', { out_trade_no: 'SMOKE001', out_refund_no: 'RS001' })).code === 0, '退款幂等');
    assert((await call('/events')).data.some(e => e.event === 'TRADE_SUCCESS'), '通知事件已记录');
    console.log('\n全部通过 [OK]');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
  finally { server.close(); }
});
