import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { UpdateChecker } from "@/components/shared/UpdateChecker";

export function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-8 py-8">
          <Outlet />
        </div>
      </main>
      <UpdateChecker />
    </div>
  );
}
