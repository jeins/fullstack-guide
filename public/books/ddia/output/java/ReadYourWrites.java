class ReadYourWrites {
    static String route(long required, long applied) {
        return applied >= required ? "follower" : "leader";
    }
    public static void main(String[] args) {
        long receipt = 7;
        System.out.println("Follower di posisi 6: " + route(receipt, 6));
        System.out.println("Follower di posisi 7: " + route(receipt, 7));
    }
}
