public class StockCollision {
    public static void main(String[] args) {
        int initialStock = 20;
        // Both replicas read the same version before either receives a replication update.
        int replicaA = initialStock - 3;
        int replicaB = initialStock - 2;
        System.out.printf("A=%d B=%d%n", replicaA, replicaB);

        int lastWriteWins = replicaB;
        int singleOwner = initialStock - 3 - 2;
        System.out.printf("B replicated last=%d%n", lastWriteWins);
        System.out.printf("Both sales applied by one owner=%d%n", singleOwner);
    }
}
