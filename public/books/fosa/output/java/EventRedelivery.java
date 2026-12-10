import java.util.HashSet;
import java.util.Set;

public class EventRedelivery {
    // All operations run sequentially in one process. This models two committed deliveries.
    static int process(String eventId, boolean deduplicate, Set<String> committedIds, int charges) {
        if (deduplicate && committedIds.contains(eventId)) {
            return charges;
        }
        committedIds.add(eventId);
        return charges + 1;
    }

    static void simulate(boolean deduplicate) {
        var committedIds = new HashSet<String>();
        int charges = process("order-42", deduplicate, committedIds, 0);
        // The first commit succeeded, but its acknowledgment never reached the broker.
        charges = process("order-42", deduplicate, committedIds, charges);
        System.out.printf("deduplicate=%s deliveries=2 charges=%d%n", deduplicate, charges);
    }

    public static void main(String[] args) {
        simulate(false);
        simulate(true);
    }
}
