import java.util.*;

class CatalogView {
    public static void main(String[] args) {
        var catalog = new HashMap<>(Map.of("buku", 90_000));
        var search = new HashMap<>(catalog);
        catalog.put("buku", 100_000);
        System.out.println("Pencarian: " + search.get("buku"));
        System.out.println("Checkout: " + catalog.get("buku"));
        search.put("buku", catalog.get("buku"));
        System.out.println("Sesudah sinkronisasi: " + search.get("buku"));
    }
}
