import java.util.*;

class SplitCounter {
    public static void main(String[] args) {
        int[] parts = new int[3];
        for (int clickId : new int[]{10, 11, 12, 13, 14, 15, 16}) {
            int bucket = Math.floorMod(clickId, parts.length);
            parts[bucket]++;
        }
        System.out.println("Bagian: " + Arrays.toString(parts));
        System.out.println("Klik konser: " + Arrays.stream(parts).sum());
    }
}
