import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/integrations/firebase/client";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import {
  ShieldCheck,
  LayoutDashboard,
  BarChart,
  Bug,
  Smartphone,
  Wifi,
  Settings,
  Menu,
  X,
  Activity,
  Database,
  FileText,
  Users,
  Bell,
} from "lucide-react";

export default function InteriorLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any | null>(null);
  const [adbAvailable] = useState<boolean | null>(null); // ADB functionality removed

  // navigation items and quick actions (define here to avoid "navigation is not defined")
  const navigation = [
    { name: "Dashboard", href: "/app/index", icon: LayoutDashboard, current: location.pathname === "/app/index" },
    { name: "Analysis", href: "/app/analysis", icon: BarChart, current: location.pathname === "/app/analysis" },
    { name: "ADB", href: "/app/adb", icon: Smartphone, current: location.pathname === "/app/adb" },
    { name: "Wireless ADB", href: "/app/wireless-adb", icon: Wifi, current: location.pathname === "/app/wireless-adb" },
  ];

  const quickActions = [
    { name: "Scan", icon: Bug, color: "text-red-500" },
    { name: "Report", icon: FileText, color: "text-green-500" },
    { name: "DB", icon: Database, color: "text-indigo-500" },
    { name: "Users", icon: Users, color: "text-yellow-500" },
  ];

  // sign out handler
  const handleSignOut = async () => {
    try {
      if (auth) {
        await firebaseSignOut(auth);
      }
    } catch (err) {
      console.error("Sign out failed", err);
    } finally {
      try {
        navigate("/auth", { replace: true });
      } catch {}
    }
  };

  // ADB availability check removed (was backend-dependent)

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    try {
      // Only register Firebase auth listener in secure contexts or on localhost
      const isSecureContext =
        typeof window !== "undefined" &&
        (window.isSecureContext || window.location.hostname === "localhost" || window.location.protocol === "https:");

      if (!isSecureContext) {
        console.warn("Skipping Firebase auth listener: insecure context");
        return;
      }

      if (!auth || typeof onAuthStateChanged !== "function") {
        console.warn("Firebase auth not available - skipping listener");
        return;
      }

      // register listener and guard callback errors
      unsubscribe = onAuthStateChanged(
        auth,
        (u) => {
          try {
            setUser(u ?? null);
          } catch (e) {
            console.error("Error handling auth state change:", e);
          }
        },
        (err) => {
          // catch errors from firebase internals
          console.error("Firebase auth listener reported an error:", err);
        }
      );
    } catch (err) {
      console.error("Failed to register Firebase auth listener (caught):", err);
    }

    return () => {
      try {
        if (typeof unsubscribe === "function") unsubscribe();
      } catch {}
    };
  }, []);

  // Optional: surface an unobtrusive banner if auth is unavailable
  const authAvailable =
    typeof window !== "undefined" &&
    (window.isSecureContext || window.location.hostname === "localhost" || window.location.protocol === "https:") &&
    !!auth;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, #4f46e5 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, #7c3aed 0%, transparent 50%)`
        }} />
      </div>

      {/* Header */}
      <header className="relative bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-expanded={sidebarOpen}
                aria-controls="app-sidebar"
                className="text-gray-800 hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              
          <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">DigitalForensics</h1>
                  <p className="text-xs text-gray-600">Professional Edition</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user && (
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={(user as any)?.user_metadata?.avatar_url} alt={(user as any)?.email ?? 'profile'} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold text-xs">
                      {((user as any)?.email ?? 'U').slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="leading-tight">
                    <p className="text-sm font-medium text-gray-900">
                      {(user as any)?.email}
                    </p>
                    <p className="text-xs text-gray-500">Forensic Analyst</p>
                  </div>
                </div>
              )}
              <Button variant="outline" size="sm" className="border-gray-300 text-gray-800 hover:bg-gray-100" onClick={handleSignOut}>
                Sign Out
              </Button>
          </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside id="app-sidebar" className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/90 backdrop-blur-sm border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex flex-col h-full pt-16 lg:pt-0">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Navigation</span>
              <Button variant="ghost" size="sm" className="text-gray-700 hover:bg-gray-100" onClick={() => setSidebarOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      item.current
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-gray-900 border border-blue-200 shadow'
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                    } ${item.disabled ? 'opacity-50 pointer-events-none' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className={`h-5 w-5 ${item.current ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Quick Actions */}
            <div className="p-4 border-t border-gray-200">
              <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Button
                      key={action.name}
                      variant="ghost"
                      size="sm"
                      className="h-auto p-3 flex flex-col items-center gap-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                    >
                      <Icon className={`h-4 w-4 ${action.color.replace('text-', 'text-')}`} />
                      <span className="text-xs">{action.name}</span>
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Status */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>System Status</span>
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs">
                  Active
                </Badge>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-0">
          <div className="p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
            {children}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Auth availability banner */}
      {!authAvailable && (
        <div className="fixed top-4 right-4 z-50 rounded-md bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 text-sm">
          Auth disabled: insecure context — use https or localhost to enable auth features.
        </div>
      )}
    </div>
  );
}
