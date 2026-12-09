import java.util.*;

class Shuffle {
    public static void main(String[] args) {
        var shards = List.of(List.of("/a", "/b"), List.of("/a", "/c"),
                             List.of("/b", "/a"));
        var reducers = List.of(new TreeMap<String, Integer>(),
                new TreeMap<String, Integer>(), new TreeMap<String, Integer>());
        for (var shard : shards) {                                // 1
            for (var url : shard) {
                int partition = Math.floorMod(url.hashCode(), reducers.size()); // 2
                reducers.get(partition).merge(url, 1, Integer::sum);           // 3
            }
        }
        for (int i = 0; i < reducers.size(); i++) {
            System.out.println("R" + i + " " + reducers.get(i));  // 4
        }
    }
}
