import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

class WindowSales {
    record Sale(String id, Instant eventTime, long amount) {}
    public static void main(String[] args) {
        var a = new Sale("A", Instant.parse("2026-01-01T10:00:12Z"), 40);
        var b = new Sale("B", Instant.parse("2026-01-01T10:00:58Z"), 60);
        var seen = new HashSet<String>();
        var totals = new HashMap<Instant, Long>();
        for (Sale sale : List.of(a, b, b)) {                      // 1
            if (!seen.add(sale.id())) continue;                   // 2
            Instant start = sale.eventTime().truncatedTo(ChronoUnit.MINUTES); // 3
            long total = totals.merge(start, sale.amount(), Long::sum);
            System.out.println(start + " total=" + total);        // 4
        }
    }
}
