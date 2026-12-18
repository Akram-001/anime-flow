import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mail, Lock, Eye, EyeOff, User, Play, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

function authMessage(error: any) {
  const code = error?.code || "";
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "An account already exists with this email. Sign in instead.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/operation-not-allowed": "Email/password registration is not enabled in Firebase Authentication.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/popup-closed-by-user": "Google sign-up was cancelled.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in popup.",
  };
  return messages[code] || error?.message || "Account creation failed. Please try again.";
}

export default function Signup() {
  const navigate = useNavigate();
  const { register, loginWithGoogle } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 6) return toast.error("Password must contain at least 6 characters.");
    if (password !== confirmPassword) return toast.error("Passwords do not match.");
    setLoading(true);
    try {
      await register(name, email, password);
      toast.success("Your 97movie account is ready.");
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
      toast.success("Your Google account is connected.");
      navigate("/profile", { replace: true });
    } catch (error) {
      toast.error(authMessage(error), { duration: 6000 });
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
          <p className="text-center text-[10px] tracking-[.32em] uppercase text-primary font-bold mb-3">97MOVIE / CREATE ACCOUNT</p>
          <h1 className="text-3xl sm:text-4xl font-black mb-2 text-center tracking-tight">Join the flow<span className="text-primary">.</span></h1>
          <p className="text-sm text-muted-foreground text-center mb-8">Create an account and keep every favorite close.</p>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" /><Input type="text" autoComplete="name" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} className="pl-10" required minLength={2} /></div>
            <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" /><Input type="email" autoComplete="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} className="pl-10" required /></div>
            <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" /><Input type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Password (minimum 6 characters)" value={password} onChange={e => setPassword(e.target.value)} className="pl-10 pr-11" required minLength={6} /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button></div>
            <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" /><Input type="password" autoComplete="new-password" placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="pl-10" required minLength={6} /></div>
            <Button type="submit" variant="hero" className="w-full h-12 rounded-xl" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account…</> : <>Create account <ArrowRight className="ml-2 h-4 w-4" /></>}</Button>
          </form>
          <Button variant="outline" className="w-full mt-3 h-12 rounded-xl" onClick={handleGoogle} disabled={loading}><span className="text-red-500 font-bold text-lg mr-2">G</span> Continue with Google</Button>
          <p className="text-center text-sm mt-6 text-muted-foreground">Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link></p>
          <div className="mt-7 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[.18em] text-muted-foreground/70"><Sparkles className="h-3 w-3 text-primary" /> One account. Your whole watchlist.</div>
        </Card>
      </motion.div>
    </div>
  );
}
