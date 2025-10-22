import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "@/integrations/firebase/client";

// Safely import Firebase auth functions
let signInWithEmailAndPassword: any;
let createUserWithEmailAndPassword: any;
let onAuthStateChanged: any;
let sendEmailVerification: any;
let signOut: any;

try {
  const firebaseAuth = require('firebase/auth');
  signInWithEmailAndPassword = firebaseAuth.signInWithEmailAndPassword;
  createUserWithEmailAndPassword = firebaseAuth.createUserWithEmailAndPassword;
  onAuthStateChanged = firebaseAuth.onAuthStateChanged;
  sendEmailVerification = firebaseAuth.sendEmailVerification;
  signOut = firebaseAuth.signOut;
} catch (error) {
  console.error('Firebase auth import failed:', error);
}
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Lock, Mail, Shield, Eye, EyeOff } from "lucide-react";
import LoadingAnimation from '@/components/LoadingAnimation';
import { z } from "zod";

const emailSchema = z.string().trim().email({ message: "Invalid email address" }).max(255);
const passwordSchema = z.string()
  .min(6, { message: "Password must be at least 6 characters" })
  .max(100, { message: "Password must not exceed 100 characters" })
  .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
  .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: "Password must contain at least one special character" });
const phoneSchema = z.string().trim().regex(/^[6-9][0-9]{9}$/, { message: "Invalid Indian phone number (10 digits)" });

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth as any, (user) => {
      if (user) {
        // ensure redirect goes to the app dashboard route
        navigate("/app/index", { replace: true });
      }
    });
    return () => unsubscribe?.();
  }, [navigate]);

  const validateInputs = () => {
    let ok = true;
    try {
      emailSchema.parse(email);
      setEmailError(null);
    } catch (err: any) {
      setEmailError(err.errors?.[0]?.message ?? "Invalid email");
      ok = false;
    }

    try {
      passwordSchema.parse(password);
      setPasswordError(null);
    } catch (err: any) {
      setPasswordError(err.errors?.[0]?.message ?? "Invalid password");
      ok = false;
    }

    if (!isLogin) {
      try {
        phoneSchema.parse(phone);
        setPhoneError(null);
      } catch (err: any) {
        setPhoneError(err.errors?.[0]?.message ?? "Invalid phone number");
        ok = false;
      }
    }

    return ok;
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateInputs()) return;
    if (!auth) {
      toast.error("Authentication is not configured.");
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        if (cred?.user) {
          // Redirect to dashboard
          navigate("/app/index", { replace: true });
          return;
        }
      } else {
        const result = await createUserWithEmailAndPassword(auth as any, email.trim(), password);
        if (result?.user) {
          try {
            const actionCodeSettings = { url: `${window.location.origin}/auth` };
            await sendEmailVerification(result.user, actionCodeSettings as any);
            toast.success("Verification email sent! Please check your inbox.");
          } catch (e: any) {
            toast.error(e?.message ?? "Failed to send verification email.");
          }
        }
        try { await signOut(auth as any); } catch {}
        setIsLogin(true);
        setEmail("");
        setPassword("");
        setPhone("");
        setPhoneError(null);
        try { navigate('/auth', { replace: true }); } catch { window.location.href = '/auth'; }
      }
    } catch (err: any) {
      const msg = err?.message ?? "An unexpected error occurred.";
      if (msg.includes("email-already-in-use")) {
        setEmailError("This email is already registered. Please login instead.");
      } else {
        toast.error(msg);
      }
    } finally {
      setIsLoading(false);
    }
  }

  // fix: complete the login video URL and define signupVideo
  const loginVideo =
    "https://cdn.dribbble.com/userupload/9348107/file/original-6bffe3326597fb40d9bdf682c02e4f6a.mp4";
  const signupVideo =
    "https://v.ftcdn.net/08/33/69/49/240_F_833694948_NwPQXyZuiAI0d98Z2G3EyZfGdMKZqpFv_ST.mp4";

  return (
    <div className="min-h-screen relative flex items-center justify-end p-4 md:p-8 bg-transparent">
      {/* Background video */}
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src={isLogin ? loginVideo : signupVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          aria-hidden
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Auth Card Container */}
      <div className="w-full max-w-md relative">
        <div 
          className="relative p-8 rounded-3xl"
          style={{
            background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
            boxShadow: '20px 20px 60px #bebebe, -20px -20px 60px #ffffff'
          }}
        >
          <div className="text-center mb-8">
            <div 
              className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
                boxShadow: 'inset 8px 8px 16px #bebebe, inset -8px -8px 16px #ffffff'
              }}
            >
              <Shield className="w-8 h-8 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>
       <p className="text-gray-600 text-sm">
              {isLogin ? 'Sign in to your DigitalForensics account' : 'Join DigitalForensics for secure analysis'}
            </p>
          </div>

          <form id="auth-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2 text-gray-700 font-medium">
                <Mail className="w-4 h-4" />
                Email Address
              </Label>
              <div 
                className="relative rounded-2xl p-4"
                style={{
                  background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
                  boxShadow: 'inset 8px 8px 16px #bebebe, inset -8px -8px 16px #ffffff'
                }}
              >
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full bg-transparent border-0 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-0"
                />
              </div>
              {emailError && <p className="text-xs text-red-500 mt-1 px-2">{emailError}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2 text-gray-700 font-medium">
                <Lock className="w-4 h-4" />
                Password
              </Label>
              <div 
                className="relative rounded-2xl p-4"
                style={{
                  background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
                  boxShadow: 'inset 8px 8px 16px #bebebe, inset -8px -8px 16px #ffffff'
                }}
              >
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full bg-transparent border-0 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-0 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && <p className="text-xs text-red-500 mt-1 px-2">{passwordError}</p>}
              {!isLogin && (
                <p className="text-xs text-gray-500 mt-2 px-2">At least 6 characters, 1 uppercase letter, and 1 special character</p>
              )}
            </div>

            {/* Phone Field - Only for Signup */}
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2 text-gray-700 font-medium">
                  <Mail className="w-4 h-4" />
                  Phone Number
                </Label>
                <div className="flex items-center gap-2">
                  <div 
                    className="flex items-center px-4 py-4 rounded-l-2xl"
                    style={{
                      background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
                      boxShadow: 'inset 8px 8px 16px #bebebe, inset -8px -8px 16px #ffffff'
                    }}
                  >
                    <span className="text-lg mr-2">🇮🇳</span>
                    <span className="text-sm font-medium text-gray-700">+91</span>
                  </div>
                  <div 
                    className="flex-1 rounded-r-2xl p-4"
                    style={{
                      background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
                      boxShadow: 'inset 8px 8px 16px #bebebe, inset -8px -8px 16px #ffffff'
                    }}
                  >
                    <Input
                      id="phone"
                      type="text"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                      inputMode="numeric"
                      maxLength={10}
                      required
                      disabled={isLoading}
                      className="w-full bg-transparent border-0 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>
                {phoneError && <p className="text-xs text-red-500 mt-1 px-2">{phoneError}</p>}
                <p className="text-xs text-gray-500 mt-2 px-2">We'll send a verification code to this number in future. For now we only record it.</p>
              </div>
            )}

            {/* Security Requirements - Only for Signup */}
            {!isLogin && (
              <div 
                className="rounded-2xl p-4 space-y-3"
                style={{
                  background: 'linear-gradient(145deg, #e6e6e6, #ffffff)',
                  boxShadow: 'inset 8px 8px 16px #bebebe, inset -8px -8px 16px #ffffff'
                }}
              >
                <p className="text-sm font-medium flex items-center gap-2 text-gray-700">
                  <Shield className="w-4 h-4" />
                  Security Requirements
                </p>
                <ul className="text-xs text-gray-600 space-y-1 ml-6 list-disc">
                  <li>Minimum 6 characters</li>
                  <li>At least 1 uppercase letter (A-Z)</li>
                  <li>At least 1 special character (!@#$%^&*...)</li>
                  <li>Email verification required before login</li>
                </ul>
              </div>
            )}

            {/* Submit Button */}
            <div className="mt-8 space-y-4">
              <Button
                type="submit"
                className="w-full h-12 text-white font-semibold rounded-2xl"
                style={{
                  background: 'linear-gradient(145deg, #4f46e5, #7c3aed)',
                  boxShadow: '8px 8px 16px #bebebe, -8px -8px 16px #ffffff'
                }}
                disabled={isLoading || !!emailError || !!passwordError}
              >
                {isLoading ? (
                  <>
                    <LoadingAnimation className="mr-2 rounded" size={20} />
                    {isLogin ? 'Signing in...' : 'Creating account...'}
                  </>
                ) : (
                  isLogin ? 'Sign In' : 'Create Account'
                )}
              </Button>

              {/* Toggle between Login/Signup */}
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <span>{isLogin ? 'New here?' : 'Already have an account?'}</span>
                  <button
                    type="button"
                    onClick={() => { 
                      setIsLogin(!isLogin); 
                      setEmailError(null); 
                      setPasswordError(null); 
                      setPhoneError(null);
                    }}
                    className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    disabled={isLoading}
                  >
                    {isLogin ? 'Create Account' : 'Sign In'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
