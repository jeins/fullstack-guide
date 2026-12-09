class LamportClock {
    private long time;
    long tick() {
        return ++time;
    }
    long receive(long incoming) {
        time = Math.max(time, incoming) + 1;
        return time;
    }
    public static void main(String[] args) {
        var a = new LamportClock();
        var b = new LamportClock();
        long message = a.tick();
        System.out.println("A kirim: " + message);
        System.out.println("B lokal: " + b.tick());
        System.out.println("B terima: " + b.receive(message));
        System.out.println("B lanjut: " + b.tick());
    }
}
