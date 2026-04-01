import { useState } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import { PalletProvider } from "@/context/PalletContext";
import { type UserRole } from "@/data/mockData";
import DashboardPage from "./pages/DashboardPage";
import ReceptionPage from "./pages/ReceptionPage";
import PalletsPage from "./pages/PalletsPage";
import ColdChainPage from "./pages/ColdChainPage";
import ProducersPage from "./pages/ProducersPage";
import InventoryPage from "./pages/InventoryPage";
import LaborPage from "./pages/LaborPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [role, setRole] = useState<UserRole>('manager');

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <PalletProvider>
            <AppLayout role={role} onRoleChange={setRole}>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/reception" element={<ReceptionPage role={role} />} />
                <Route path="/pallets" element={<PalletsPage role={role} />} />
                <Route path="/cold-chain" element={<ColdChainPage role={role} />} />
                <Route path="/producers" element={<ProducersPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/labor" element={<LaborPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/settings" element={<SettingsPage role={role} onRoleChange={setRole} />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </PalletProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
