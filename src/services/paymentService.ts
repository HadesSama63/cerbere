import { getDb } from "./database";
import { recalcInvoicePaymentStatus } from "./invoiceService";
import type { Payment, PaymentFormData } from "@/types";

export async function getPayments(invoiceId: number): Promise<Payment[]> {
  const db = await getDb();
  return db.select<Payment[]>(
    "SELECT * FROM payments WHERE invoice_id = $1 ORDER BY date_paiement DESC",
    [invoiceId],
  );
}

export async function addPayment(data: PaymentFormData): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    `INSERT INTO payments (invoice_id, date_paiement, montant, methode, reference, notes)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      data.invoice_id,
      data.date_paiement,
      data.montant,
      data.methode,
      data.reference,
      data.notes,
    ],
  );
  await recalcInvoicePaymentStatus(data.invoice_id);
  return result.lastInsertId ?? 0;
}

export async function deletePayment(
  paymentId: number,
  invoiceId: number,
): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM payments WHERE id = $1", [paymentId]);
  await recalcInvoicePaymentStatus(invoiceId);
}
