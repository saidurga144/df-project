import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import ErrorBoundary from "@/components/ErrorBoundary";
import InteriorLayout from "@/components/InteriorLayoutSimple";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Index from "./pages/IndexSimple";
import Analysis from "./pages/AnalysisSimple";
import AdbDashboard from "./pages/AdbDashboard";
import ProfessionalAdbDashboard from "./pages/ProfessionalAdbDashboard";
import WirelessAdbDashboard from "./pages/TestWirelessAdb";
import WirelessAdbDashboardSimple from "./pages/WirelessAdbDashboardSimple";
import RealWifiScanner from "./pages/RealWifiScanner";
import SimpleWifiScanner from "./pages/SimpleWifiScanner";
import SecureAdbDashboard from "./pages/SecureAdbDashboard";
import NotFound from "./pages/NotFound";



function LayoutWrapper() {
  return (
    <ProtectedRoute>
      <InteriorLayout>
        <Outlet />
      </InteriorLayout>
    </ProtectedRoute>
  );
}

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <ErrorBoundary>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Protected Routes */}
                <Route path="/app" element={<LayoutWrapper />}>
                  <Route index element={<Index />} />
                  <Route path="index" element={<Index />} />
                  <Route path="analysis" element={<Analysis />} />
                  <Route path="adb" element={<AdbDashboard />} />
                  <Route path="adb-pro" element={<ProfessionalAdbDashboard />} />
                  <Route path="wireless-adb" element={<WirelessAdbDashboard />} />
                  <Route path="wireless-adb-full" element={<WirelessAdbDashboardSimple />} />
                  <Route path="wifi-scanner" element={<RealWifiScanner />} />
                  <Route path="simple-wifi" element={<SimpleWifiScanner />} />
                  <Route path="secure-adb" element={<SecureAdbDashboard />} />
                </Route>

                {/* Fallback Routes */}
                <Route path="/auth" element={<Navigate to="/login" replace />} />
                <Route path="/index" element={<Navigate to="/app/index" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ErrorBoundary>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
