import java.util.Locale;

public class ModuleMetrics {
    private static String format(double value) {
        return Double.isNaN(value) ? "undefined" : String.format(Locale.ROOT, "%.2f", value);
    }

    private static int count(String input) {
        int value = Integer.parseInt(input);
        if (value < 0) {
            throw new IllegalArgumentException("Counts must be nonnegative.");
        }
        return value;
    }

    public static void main(String[] args) {
        if (args.length != 4) {
            System.err.println("Usage: java ModuleMetrics.java abstract concrete incoming outgoing");
            System.exit(1);
        }

        try {
            double abstractTypes = count(args[0]);
            double concreteTypes = count(args[1]);
            double incoming = count(args[2]);
            double outgoing = count(args[3]);

            double abstractness = abstractTypes / (abstractTypes + concreteTypes);
            double instability = outgoing / (outgoing + incoming);
            double distance = Math.abs(abstractness + instability - 1);
            System.out.printf("A=%s I=%s D=%s%n",
                    format(abstractness), format(instability), format(distance));
        } catch (IllegalArgumentException ex) {
            System.err.println("Supply four nonnegative integer counts.");
            System.exit(1);
        }
    }
}
