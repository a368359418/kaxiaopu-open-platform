import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.util.*;

/** 卡小铺开放接口签名 - Java 8+（零依赖） */
public class SignDemo {
    /** 排除 sign/sign_type 与空值 -> key 升序 -> k=v& 去尾& */
    public static String buildSignString(Map<String, String> params) {
        List<String> keys = new ArrayList<>();
        for (Map.Entry<String, String> e : params.entrySet()) {
            if (e.getKey().equals("sign") || e.getKey().equals("sign_type")) continue;
            if (e.getValue() == null || e.getValue().isEmpty()) continue;
            keys.add(e.getKey());
        }
        Collections.sort(keys);
        StringBuilder sb = new StringBuilder();
        for (String k : keys) {
            if (sb.length() > 0) sb.append('&');
            sb.append(k).append('=').append(params.get(k));
        }
        return sb.toString();
    }

    public static String signMD5(Map<String, String> params, String key) throws Exception {
        String src = buildSignString(params) + key;
        MessageDigest md = MessageDigest.getInstance("MD5");
        byte[] d = md.digest(src.getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : d) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    public static String signRSA(Map<String, String> params, PrivateKey pk) throws Exception {
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(pk);
        s.update(buildSignString(params).getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(s.sign());
    }

    public static boolean verifyRSA(Map<String, String> params, String sign, PublicKey pub) throws Exception {
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initVerify(pub);
        s.update(buildSignString(params).getBytes(StandardCharsets.UTF_8));
        return s.verify(Base64.getDecoder().decode(sign));
    }

    public static void main(String[] args) throws Exception {
        Map<String, String> p = new LinkedHashMap<>();
        p.put("pid", "1000"); p.put("name", "测试商品");
        p.put("money", "9.90"); p.put("timestamp", "1764880000");
        System.out.println("待签串: " + buildSignString(p) + "your_key");
        System.out.println("MD5   : " + signMD5(p, "your_key"));
    }
}
