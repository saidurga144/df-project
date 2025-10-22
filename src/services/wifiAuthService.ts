const API_BASE_URL = 'http://localhost:3001/api';

export interface AuthResponse {
  token: string;
  user: {
    username: string;
  };
}

export class WifiAuthService {
  private static instance: WifiAuthService;
  private token: string | null = null;

  private constructor() {}

  static getInstance(): WifiAuthService {
    if (!WifiAuthService.instance) {
      WifiAuthService.instance = new WifiAuthService();
    }
    return WifiAuthService.instance;
  }

  async authenticate(username: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      const authData: AuthResponse = await response.json();
      this.token = authData.token;
      
      // Store token in localStorage for persistence
      localStorage.setItem('wifi_auth_token', authData.token);
      
      return authData;
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    }
  }

  async authenticateDemo(): Promise<AuthResponse> {
    // For demo purposes, create a mock authentication
    return this.authenticate('demo', 'demo');
  }

  getToken(): string | null {
    if (!this.token) {
      // Try to get token from localStorage
      this.token = localStorage.getItem('wifi_auth_token');
    }
    return this.token;
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  logout(): void {
    this.token = null;
    localStorage.removeItem('wifi_auth_token');
  }

  async validateToken(): Promise<boolean> {
    const token = this.getToken();
    if (!token) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/network/status`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }
}