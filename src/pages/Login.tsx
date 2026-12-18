import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mail, Lock, Eye, EyeOff, Play, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

function authMessage(error: any) {
  const code = error?.code || "";
  const messages: Record<string, string> = {
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account exists with this email.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase Authentication.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in popup.",
  };
  return messages[code] || error?.message || "Sign in failed. Please try again.";
}

export default function Login() {
  const navigate = useNavigate();
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back to 97movie.");
      navigate("/profile", { replace: true });
    } catch (error) {
      toast.error(authMessage(error), { duration: 6000 });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success("Signed in with Google.");
      navigate("/profile", { replace: true });
    } catch (error) {
      toast.error(authMessage(error), { duration: 6000 });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      toast.error("Enter your email address first.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      toast.success("Password reset email sent. Check your inbox.");
    } catch (error) {
      toast.error(authMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen min-h-screen flex items-center justify-center p-5 sm:p-8">
      <div className="auth-orbit auth-orbit-one" /><div className="auth-orbit auth-orbit-two" />
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <Card className="auth-card p-7 sm:p-9 rounded-[2rem] w-full">
          <div className="auth-brand-mark"><Play className="w-5 h-5 fill-current" /></div>
          <p className="text-center text-[10px] tracking-[.32em] uppercase text-primary font-bold mb-3">97MOVIE / MEMBER ACCESS</p>
          <h1 className="text-3xl sm:text-4xl font-black mb-2 text-center tracking-tight">Welcome back<span className="text-primary">.</span></h1>
          <p className="text-sm text-muted-foreground text-center mb-8">Sign in to continue your watchlist.</p>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" /><Input type="email" autoComplete="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} className="pl-10" required /></div>
            <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" /><Input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="pl-10 pr-11" required /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button></div>
            <div className="text-right"><button type="button" onClick={handleReset} disabled={loading} className="text-sm text-primary hover:underline">Forgot password?</button></div>
            <Button type="submit" variant="hero" className="w-full h-12 rounded-xl" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait…</> : <>Sign In <ArrowRight className="ml-2 h-4 w-4" /></>}</Button>
          </form>
          <Button variant="outline" className="w-full mt-3 h-12 rounded-xl" onClick={handleGoogle} disabled={loading}><span className="text-red-500 font-bold text-lg mr-2">G</span> Continue with Google</Button>
          <p className="text-center text-sm mt-6 text-muted-foreground">Don’t have an account? <Link to="/signup" className="text-primary font-semibold hover:underline">Create account</Link></p>
          <div className="mt-7 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[.18em] text-muted-foreground/70"><Sparkles className="h-3 w-3 text-primary" /> Discover more. Save what you love.</div>
        </Card>
      </motion.div>
    </div>
  );
}
