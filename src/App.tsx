import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { SetupPage } from "@/pages/SetupPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ClientsPage } from "@/pages/ClientsPage";
import { ProductsPage } from "@/pages/ProductsPage";
import { QuotesPage } from "@/pages/QuotesPage";
import { QuoteEditorPage } from "@/pages/QuoteEditorPage";
import { QuoteDetailPage } from "@/pages/QuoteDetailPage";
import { InvoicesPage } from "@/pages/InvoicesPage";
import { InvoiceEditorPage } from "@/pages/InvoiceEditorPage";
import { InvoiceDetailPage } from "@/pages/InvoiceDetailPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { isSetupCompleted } from "@/services/settingsService";
import { runMaintenanceTasks } from "@/services/maintenanceService";

function App() {
  const [loading, setLoading] = useState(true);
  const [setupDone, setSetupDone] = useState(false);

  useEffect(() => {
    isSetupCompleted()
      .then((done) => {
        setSetupDone(done);
        if (done) runMaintenanceTasks().catch(console.error);
      })
      .catch(() => setSetupDone(false))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950">
        <LoadingSpinner text="Chargement..." />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/setup" element={<SetupPage />} />
          <Route
            path="/"
            element={
              setupDone ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Navigate to="/setup" replace />
              )
            }
          />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/quotes" element={<QuotesPage />} />
            <Route path="/quotes/new" element={<QuoteEditorPage />} />
            <Route path="/quotes/:id" element={<QuoteDetailPage />} />
            <Route path="/quotes/:id/edit" element={<QuoteEditorPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/invoices/new" element={<InvoiceEditorPage />} />
            <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
            <Route path="/invoices/:id/edit" element={<InvoiceEditorPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}

export default App;
