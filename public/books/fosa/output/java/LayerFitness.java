import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

public class LayerFitness {
    private static final Set<String> ALLOWED =
            Set.of("Controller:Service", "Service:Persistence");

    public static void main(String[] args) {
        var dependencies = new ArrayList<>(List.of("Controller:Service", "Service:Persistence"));
        dependencies.addAll(Arrays.asList(args));

        for (String edge : dependencies) {
            if (!ALLOWED.contains(edge)) {
                System.err.println("FAIL: forbidden dependency " + edge);
                System.exit(1);
            }
        }
        System.out.println("PASS: " + dependencies.size() + " dependencies checked");
    }
}
