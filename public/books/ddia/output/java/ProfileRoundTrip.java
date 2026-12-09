import java.util.*;

class ProfileRoundTrip {
    public static void main(String[] args) {
        var stored = Map.of("alamat", "Solo", "bahasa", "ja");
        var rebuilt = Map.of("alamat", "Medan");
        var patched = new HashMap<>(stored);
        patched.put("alamat", "Medan");
        System.out.println("Tulis ulang: " + rebuilt.getOrDefault("bahasa", "hilang"));
        System.out.println("Patch: " + patched.get("bahasa"));
    }
}
