// 异步回调验签 - Node.js（零依赖）
// 平台 GET notify_url；验签通过且 trade_status=TRADE_SUCCESS 才发货
const crypto = require('crypto');

function buildSignString(params) {
  return Object.keys(params)
    .filter(k => k !== 'sign' && k !== 'sign_type' && params[k] !== '' && params[k] != null)
    .sort().map(k => `${k}=${params[k]}`).join('&');
}
function verify(query, { md5Key, rsaPublicKey }) {
  const sign = query.sign;
  if (!sign) return false;
  const copy = { ...query }; delete copy.sign; delete copy.sign_type;
  const src = buildSignString(copy);
  if (query.sign_type === 'RSA') {
    if (!rsaPublicKey) return false;
    const v = crypto.createVerify('RSA-SHA256');
    v.update(src, 'utf8');
    return v.verify(rsaPublicKey, sign, 'base64');
  }
  const expect = crypto.createHash('md5').update(src + md5Key, 'utf8').digest('hex');
  return expect === sign;
}

// 用法：verify(req.query, { md5Key: process.env.KXP_KEY, rsaPublicKey: PLATFORM_PUBLIC_KEY })
module.exports = { buildSignString, verify };
