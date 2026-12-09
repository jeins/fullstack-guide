import java.nio.file.*;
import java.util.*;

class TopUrls {
    public static void main(String[] args) throws Exception {
        var counts = new HashMap<String, Long>();                 // 1
        try (var lines = Files.newBufferedReader(Path.of(args[0]))) {
            String line;
            while ((line = lines.readLine()) != null) {
                String[] fields = line.strip().split("\\s+");     // 2
                if (fields.length < 7) throw new IllegalArgumentException(line);
                counts.merge(fields[6], 1L, Long::sum);           // 3
            }
        }
        var entries = new ArrayList<>(counts.entrySet());         // 4
        entries.sort(Map.Entry.<String, Long>comparingByValue().reversed()
                .thenComparing(Map.Entry.comparingByKey()));
        entries.stream().limit(5).forEach(entry ->                // 5
                System.out.println(entry.getValue() + " " + entry.getKey()));
    }
}
