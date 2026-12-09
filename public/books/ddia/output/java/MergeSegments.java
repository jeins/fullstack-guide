import java.util.*;

class MergeSegments {
    public static void main(String[] args) {
        var older = Map.of("A", 1, "C", 3);
        var newer = Map.of("A", 2, "B", 4);
        var result = new TreeMap<String, Integer>();
        result.putAll(older);
        result.putAll(newer);
        System.out.println(result);
    }
}
