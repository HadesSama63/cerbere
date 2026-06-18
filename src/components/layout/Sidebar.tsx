import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  Receipt,
  Settings,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

const navigation = [
  { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Produits & Services", href: "/products", icon: Package },
  { name: "Devis", href: "/quotes", icon: FileText },
  { name: "Factures", href: "/invoices", icon: Receipt },
];

export function Sidebar() {
  return (
    <aside className="flex h-screen w-64 flex-col border-r border-zinc-800/60 bg-zinc-950">
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10">
          <Shield className="h-5 w-5 text-blue-400" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-zinc-50">
          Cerbère
        </span>
      </div>

      <Separator className="bg-zinc-800/60" />

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-zinc-800/80 text-zinc-50"
                  : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200",
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    isActive ? "text-blue-400" : "text-zinc-500",
                  )}
                />
                {item.name}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <Separator className="bg-zinc-800/60" />

      <div className="px-3 py-3">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
              isActive
                ? "bg-zinc-800/80 text-zinc-50"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200",
            )
          }
        >
          <Settings className="h-5 w-5 shrink-0 text-zinc-500" />
          Paramètres
        </NavLink>
      </div>
    </aside>
  );
}
