<?php
require __DIR__ . '/sign.php';
$pid = getenv('KXP_PID'); $key = getenv('KXP_KEY');
if (!$pid || !$key) { fwrite(STDERR, "请先设置 KXP_PID 与 KXP_KEY\n"); exit(1); }
$params = [
    'pid' => $pid,
    'out_trade_no' => 'ORDER_' . time(),
    'notify_url' => 'https://your.domain/notify',
    'return_url' => 'https://your.domain/return',
    'name' => '测试商品', 'money' => '9.90', 'method' => 'jump',
    'timestamp' => (string)time(),
];
$params['sign'] = sign_md5($params, $key);
$ch = curl_init('https://pay.ilinlink.com/api.php?s=pay/create');
curl_setopt_array($ch, [CURLOPT_POST=>true, CURLOPT_POSTFIELDS=>http_build_query($params), CURLOPT_RETURNTRANSFER=>true]);
$res = curl_exec($ch); curl_close($ch);
echo $res . "\n";
