import java.util.*;

class OrderProjection {
    enum Event { CREATED, PAID, REFUNDED }
    public static void main(String[] args) {
        var history = List.of(Event.CREATED, Event.PAID, Event.REFUNDED);
        long net = 0;
        for (var event : history) {
            net += switch (event) {
                case CREATED -> 0;
                case PAID -> 75_000;
                case REFUNDED -> -75_000;
            };
            System.out.println(event + " · penjualan neto " + net);
        }
    }
}
