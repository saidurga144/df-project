import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "@/integrations/firebase/client";
import { onAuthStateChanged } from 'firebase/auth';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import MalwareAnalysisTool from "@/components/MalwareAnalysisTool";
import { ArrowLeft, ShieldAlert, Bug, Activity, TrendingUp, AlertTriangle } from "lucide-react";
import { theme } from "@/lib/theme";

export default function Analysis() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    if (!auth) {
      // Firebase not initialized — redirect to auth page
      navigate('/auth');
      return;
    }

    const unsubscribe = onAuthStateChanged(auth as any, (u) => {
      setUser(u as any);
      if (!u) navigate('/auth');
    });
    return () => unsubscribe();
  }, [navigate]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-red-50 flex items-center justify-center">
            <Bug className="h-6 w-6 text-red-500" />
            </div>
            <div>
            <h1 className="text-3xl font-bold text-gray-900">Malware Analysis</h1>
            <p className="text-gray-600">Advanced threat detection and behavioral analysis</p>
            </div>
          </div>
          <Button
            variant="outline"
          onClick={() => navigate("/app")}
          className="gap-2 border-gray-300 text-gray-800 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </div>

      {/* Analysis Stats - removed */}

      {/* Analysis Tool */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="text-gray-900 flex items-center gap-2">
            <Bug className="h-5 w-5 text-red-500" />
            Malware Analysis Engine
          </CardTitle>
          <CardDescription className="text-gray-600">
            Upload files for comprehensive security analysis using multiple detection engines
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MalwareAnalysisTool />
        </CardContent>
      </Card>
    </div>
  );
}
