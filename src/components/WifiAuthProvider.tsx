import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Wifi, Shield, CheckCircle } from 'lucide-react';
import { WifiAuthService, AuthResponse } from '@/services/wifiAuthService';
import { toast } from 'sonner';

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: { username: string } | null;
  login: (username: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const WifiAuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const authService = WifiAuthService.getInstance();

  useEffect(() => {
    // Check for existing authentication on mount
    const initAuth = async () => {
      const existingToken = authService.getToken();
      if (existingToken) {
        const isValid = await authService.validateToken();
        if (isValid) {
          setToken(existingToken);
          setIsAuthenticated(true);
          setUser({ username: 'demo' }); // In production, decode from token
        } else {
          authService.logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const authData: AuthResponse = await authService.authenticate(username, password);
      setToken(authData.token);
      setUser(authData.user);
      setIsAuthenticated(true);
      toast.success('Successfully authenticated for WiFi monitoring');
    } catch (error) {
      toast.error('Authentication failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginDemo = async () => {
    setIsLoading(true);
    try {
      const authData: AuthResponse = await authService.authenticateDemo();
      setToken(authData.token);
      setUser(authData.user);
      setIsAuthenticated(true);
      toast.success('Demo authentication successful');
    } catch (error) {
      toast.error('Demo authentication failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    toast.info('Logged out from WiFi monitoring');
  };

  const value: AuthContextType = {
    isAuthenticated,
    token,
    user,
    login,
    loginDemo,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

interface LoginFormProps {
  onSuccess?: () => void;
}

export const WifiLoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { login, loginDemo, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await login(username, password);
      onSuccess?.();
    } catch (error) {
      setError('Invalid credentials. Please try again.');
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    try {
      await loginDemo();
      onSuccess?.();
    } catch (error) {
      setError('Demo authentication failed. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <Wifi className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl">WiFi Context Authentication</CardTitle>
          <CardDescription>
            Secure access to network monitoring and ADB device discovery
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleDemoLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading Demo...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Demo Access
              </>
            )}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            <p>Demo credentials work for testing purposes</p>
            <p className="mt-1">Features: Network scanning, ADB discovery, Real-time monitoring</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export const WifiAuthGuard: React.FC<AuthGuardProps> = ({ 
  children, 
  fallback = <WifiLoginForm /> 
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};