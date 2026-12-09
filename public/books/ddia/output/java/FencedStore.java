class FencedStore {
    private long highest = -1;
    private String value = "awal";

    synchronized boolean write(long token, String next) {
        if (token < highest) return false;
        highest = token;
        value = next;
        return true;
    }
    public static void main(String[] args) {
        var store = new FencedStore();
        System.out.println("Token 8 diterima: " + store.write(8, "baru"));
        System.out.println("Token 7 diterima: " + store.write(7, "lama"));
        System.out.println("Nilai akhir: " + store.value);
    }
}
