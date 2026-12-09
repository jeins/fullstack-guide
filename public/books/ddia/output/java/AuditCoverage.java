import java.util.Locale;

class AuditCoverage {
    record Group(String name, int population, int audited, int findings) {}
    public static void main(String[] args) {
        for (Group g : new Group[]{new Group("A", 1000, 100, 10),
                                   new Group("B", 1000, 10, 1)}) { // 1
            double coverage = 100.0 * g.audited() / g.population(); // 2
            String rate = g.audited() == 0 ? "belum terukur" :
                    String.format(Locale.ROOT, "%.1f%%",
                            100.0 * g.findings() / g.audited());   // 3
            System.out.printf(Locale.ROOT, "%s cakupan=%.1f%% temuan/audit=%s%n",
                    g.name(), coverage, rate);                    // 4
        }
    }
}
