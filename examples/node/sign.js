// 卡小铺开放接口签名 - Node.js（零依赖）
// 规则：排除 sign/sign_type 与空值 -> key 升序 -> k=v& 去尾& -> + key -> md5
const crypto = require('crypto');

function buildSignString(params) {
  return Object.keys(params)
    .filter(k => k !== 'sign' && k !== 'sign_type' && params[k] !== '' && params[k] != null)
    .sort()
    .map(k => `${k}=${params[k]}`)
    .join('&');
}

function signMD5(params, key) {
  return crypto.createHash('md5').update(buildSignString(params) + key, 'utf8').digest('hex');
}

function signRSA(params, privateKeyPem) {
  const s = crypto.createSign('RSA-SHA256');
  s.update(buildSignString(params), 'utf8');
  return s.sign(privateKeyPem, 'base64');
}

function verifyRSAResponse(params, sign, publicKeyPem) {
  const v = crypto.createVerify('RSA-SHA256');
  v.update(buildSignString(params), 'utf8');
  return v.verify(publicKeyPem, sign, 'base64');
}

module.exports = { buildSignString, signMD5, signRSA, verifyRSAResponse };

if (require.main === module) {
  const params = { pid: 1000, name: '测试商品', money: '9.90', timestamp: '1764880000' };
  console.log('待签串:', buildSignString(params) + 'your_key');
  console.log('MD5  :', signMD5(params, 'your_key'));
}
