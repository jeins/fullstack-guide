import java.util.ArrayList;
import java.util.List;

public class BidRouting {
    static final class Recipient {
        final String name;
        final List<String> inbox = new ArrayList<>();

        Recipient(String name) {
            this.name = name;
        }
    }

    static List<String> deliver(String bid, List<Recipient> destinations) {
        var receivedBy = new ArrayList<String>();
        for (var destination : destinations) {
            destination.inbox.add(bid);
            receivedBy.add(destination.name);
        }
        return receivedBy;
    }

    static void send(String bid, List<Recipient> subscribers, List<Recipient> explicitQueues) {
        var topicDeliveries = deliver(bid, subscribers);
        var queueDeliveries = deliver(bid, explicitQueues);
        System.out.printf("%s  topic=%s  queues=%s%n", bid, topicDeliveries, queueDeliveries);
    }

    public static void main(String[] args) {
        var subscribers = new ArrayList<Recipient>();
        var explicitQueues = new ArrayList<Recipient>();
        for (var name : List.of("Capture", "Tracking", "Analytics")) {
            subscribers.add(new Recipient(name));
            explicitQueues.add(new Recipient(name));
        }
        send("A", subscribers, explicitQueues);

        var historyQueue = new Recipient("History");
        subscribers.add(new Recipient("History"));
        send("B", subscribers, explicitQueues);

        explicitQueues.add(historyQueue);
        send("C", subscribers, explicitQueues);
    }
}
