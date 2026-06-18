import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { PAYMENT_METHODS } from "@/lib/constants";
import { formatCurrency } from "@/lib/formatters";
import { addPayment } from "@/services/paymentService";
import type { PaymentMethod } from "@/types";

interface PaymentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceId: number;
  remainingAmount: number;
  onPaymentAdded: () => void;
}

export function PaymentForm({
  open,
  onOpenChange,
  invoiceId,
  remainingAmount,
  onPaymentAdded,
}: PaymentFormProps) {
  const [montant, setMontant] = useState(remainingAmount);
  const [datePaiement, setDatePaiement] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [methode, setMethode] = useState<PaymentMethod>("virement");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    if (montant <= 0) return;
    setSaving(true);
    try {
      await addPayment({
        invoice_id: invoiceId,
        date_paiement: datePaiement,
        montant,
        methode,
        reference,
        notes: "",
      });
      onPaymentAdded();
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-zinc-800 bg-zinc-900 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enregistrer un paiement</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="rounded-lg bg-zinc-800/50 p-3 text-center">
            <p className="text-xs text-zinc-500">Restant dû</p>
            <p className="text-lg font-semibold text-zinc-50">
              {formatCurrency(remainingAmount)}
            </p>
          </div>

          <div>
            <Label>Montant (€) *</Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              max={remainingAmount}
              value={montant || ""}
              onChange={(e) => setMontant(parseFloat(e.target.value) || 0)}
              className="mt-1.5 border-zinc-700 bg-zinc-800/50 font-mono"
            />
          </div>

          <div>
            <Label>Date du paiement</Label>
            <Input
              type="date"
              value={datePaiement}
              onChange={(e) => setDatePaiement(e.target.value)}
              className="mt-1.5 border-zinc-700 bg-zinc-800/50"
            />
          </div>

          <div>
            <Label>Mode de paiement</Label>
            <Select
              value={methode}
              onValueChange={(v) => v && setMethode(v as PaymentMethod)}
            >
              <SelectTrigger className="mt-1.5 border-zinc-700 bg-zinc-800/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-800">
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Référence</Label>
            <Input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="N° de chèque, référence virement..."
              className="mt-1.5 border-zinc-700 bg-zinc-800/50"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="border-zinc-700"
            onClick={() => onOpenChange(false)}
          >
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={saving || montant <= 0}>
            {saving ? "Enregistrement..." : "Enregistrer le paiement"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
