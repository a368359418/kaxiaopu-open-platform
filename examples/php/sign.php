<?php
// 卡小铺开放接口签名 - PHP 7+
// 规则同系统 Payment::getSignContent()：排除 sign/sign_type 与空值 -> ksort -> k=v& 去尾&
function buildSignString(array $params): string {
    unset($params['sign'], $params['sign_type']);
    foreach ($params as $k => $v) {
        if ($v === null || $v === '' || is_array($v)) unset($params[$k]);
    }
    ksort($params);
    $parts = [];
    foreach ($params as $k => $v) $parts[] = $k . '=' . $v;
    return implode('&', $parts);
}
function sign_md5(array $params, string $key): string {
    return md5(buildSignString($params) . $key);
}
function sign_rsa(array $params, $privateKey): string {
    $sign = '';
    openssl_sign(buildSignString($params), $sign, $privateKey, OPENSSL_ALGO_SHA256);
    return base64_encode($sign);
}
function verify_rsa(array $params, string $sign, $publicKey): bool {
    return openssl_verify(buildSignString($params), base64_decode($sign), $publicKey, OPENSSL_ALGO_SHA256) === 1;
}
if (PHP_SAPI === 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    $p = ['pid'=>1000, 'name'=>'测试商品', 'money'=>'9.90', 'timestamp'=>'1764880000'];
    echo "待签串: " . buildSignString($p) . "your_key\n";
    echo "MD5   : " . sign_md5($p, 'your_key') . "\n";
}
