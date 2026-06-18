import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  className?: string;
  text?: string;
}

export function LoadingSpinner({ className, text }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className={cn("h-8 w-8 animate-spin text-blue-400", className)} />
      {text && <p className="mt-3 text-sm text-zinc-400">{text}</p>}
    </div>
  );
}
