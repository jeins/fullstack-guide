import java.util.*;

class ResponsePercentiles {
    static long nearestRank(long[] sorted, int percentile) {
        int rank = (int) Math.ceil(sorted.length * (percentile / 100.0));
        return sorted[rank - 1];
    }
    public static void main(String[] args) {
        long[] times = new long[100];
        Arrays.fill(times, 20);
        times[0] = times[1] = 1000;
        Arrays.sort(times);
        for (int p : new int[]{50, 95, 99}) {
            System.out.printf("p%d = %d ms%n", p, nearestRank(times, p));
        }
    }
}
