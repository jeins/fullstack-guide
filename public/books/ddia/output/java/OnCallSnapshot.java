class OnCallSnapshot {
    record Roster(boolean dina, boolean bima) {}
    public static void main(String[] args) {
        var start = new Roster(true, true);
        boolean dinaLeaves = start.bima();
        boolean bimaLeaves = start.dina();
        var after = new Roster(!dinaLeaves, !bimaLeaves);
        System.out.println("Sesudah dua commit: " + after);
        var afterDina = new Roster(!dinaLeaves, start.bima());
        boolean bimaMayLeaveAfterDina = afterDina.dina();
        var serial = new Roster(false, !bimaMayLeaveAfterDina);
        System.out.println("Jika diproses berurutan: " + serial);
    }
}
