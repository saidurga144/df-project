import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "@/integrations/firebase/client";
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  BarChart,
  Folder,
  Settings as SettingsIcon,
  Bug,
  Smartphone,
  Activity,
  Database,
  FileText,
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth as any, (u) => {
      setUser(u as any);
      setIsLoading(false);
      if (!u) navigate('/auth');
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth as any);
      toast.success("Signed out successfully");
      navigate('/auth');
    } catch (e) {
      toast.error("Error signing out");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to MDForensics</h1>
          <p className="text-gray-600">Professional mobile device forensics and analysis platform</p>
        </div>
        {/* user info moved to global header */}
      </div>

      {/* Stats Overview - removed */}

      {/* Main Tools Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Malware Analysis Tool */}
        <Card className="bg-white border border-gray-200 hover:bg-gray-50 transition-all duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-red-50 flex items-center justify-center">
                <Bug className="h-6 w-6 text-red-500" />
                </div>
              <div>
                <CardTitle className="text-gray-900">Malware Analysis</CardTitle>
                <CardDescription className="text-gray-600">Advanced threat detection and analysis</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-700">
              Analyze files locally with hashes, heuristics, and behavioral analysis. 
              Integrated with VirusTotal API for comprehensive threat intelligence.
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle className="h-3 w-3 mr-1" />
                Active
              </Badge>
              <Badge variant="outline" className="border-gray-300 text-gray-700">
                127 scans today
              </Badge>
            </div>
            <Button asChild className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white shadow">
              <Link to="/app/analysis">Open Analysis Tool</Link>
            </Button>
          </CardContent>
        </Card>

        {/* ADB Professional Dashboard */}
        <Card className="bg-white border border-gray-200 hover:bg-gray-50 transition-all duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <Smartphone className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <CardTitle className="text-gray-900">ADB Professional Dashboard</CardTitle>
                <CardDescription className="text-gray-600">Advanced device management and control</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-700">
              Connect to Android devices via ADB for comprehensive forensics analysis. 
              Real-time device monitoring, data extraction, and shell access.
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Activity className="h-3 w-3 mr-1" />
                3 Devices
              </Badge>
              <Badge variant="outline" className="border-gray-300 text-gray-700">
                Backend Active
              </Badge>
            </div>
            <Button asChild className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white shadow">
              <Link to="/app/adb-dashboard">Open ADB Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & System Status - removed */}
    </div>
  );
};

export default Index;
