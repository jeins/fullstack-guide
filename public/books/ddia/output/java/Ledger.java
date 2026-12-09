import java.util.*;

class Ledger {
    record Receipt(long amount, long balanceAfter) {}
    private long balance = 100;
    private final Map<String, Receipt> receipts = new HashMap<>();

    synchronized Receipt debit(String id, long amount) {          // 1
        var prior = receipts.get(id);
        if (prior != null) {
            if (prior.amount() != amount)
                throw new IllegalArgumentException("ID dipakai untuk nilai berbeda");
            return prior;                                         // 2
        }
        if (amount <= 0 || amount > balance)
            throw new IllegalArgumentException("Nominal tidak valid");
        balance -= amount;
        var receipt = new Receipt(amount, balance);
        receipts.put(id, receipt);                                // 3
        return receipt;
    }
    public static void main(String[] args) {
        Ledger ledger = new Ledger();
        System.out.println(ledger.debit("P7", 30));
        System.out.println(ledger.debit("P8", 10));
        System.out.println(ledger.debit("P7", 30));               // 4
        System.out.println("Saldo sekarang " + ledger.balance);
    }
}
