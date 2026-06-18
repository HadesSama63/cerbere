import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { QUOTE_STATUS_CONFIG, INVOICE_STATUS_CONFIG } from "@/lib/constants";
import type { QuoteStatus, InvoiceStatus } from "@/types";

interface StatusBadgeProps {
  status: QuoteStatus | InvoiceStatus;
  type: "quote" | "invoice";
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const config =
    type === "quote"
      ? QUOTE_STATUS_CONFIG[status as QuoteStatus]
      : INVOICE_STATUS_CONFIG[status as InvoiceStatus];

  if (!config) return null;

  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent px-2.5 py-0.5 text-xs font-medium",
        config.color,
      )}
    >
      {config.label}
    </Badge>
  );
}
