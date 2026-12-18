import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mail, Lock, Eye, EyeOff, Play, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (!userDoc.exists()) {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: user.displayName || "",
          email: user.email || "",
          role: "user",
          banned: false,
          createdAt: serverTimestamp(),
        });
      }

      const data = userDoc.exists() ? userDoc.data() : { banned: false };

      if (data?.banned) {
        await signOut(auth);
        toast("🚫 Your account is banned", {
          description: "Contact the admin if this is a mistake.",
          duration: 4000,
        });
        setLoading(false);
        return; // يبقى في صفحة تسجيل الدخول
      }

      toast("👋 Welcome back!", {
        description: "You are now logged in.",
        duration: 3000,
      });
      navigate("/profile");

    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      let data: any = { banned: false };
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) data = userDoc.data();
        else await setDoc(doc(db, "users", user.uid), {
          uid: user.uid, name: user.displayName || "", email: user.email || "",
          role: "user", banned: false, createdAt: serverTimestamp(),
        });
      } catch (profileError) {
        console.error("Google auth succeeded but profile sync failed:", profileError);
        toast.warning("Signed in, but your profile could not sync. Some account features may be limited.");
      }

      if (data?.banned) {
        await signOut(auth);
        toast("🚫 Your account is banned", {
          description: "Contact the admin if this is a mistake.",
          duration: 4000,
        });
        setLoading(false);
        return;
      }

      toast("👋 Welcome back!", {
        description: "You are now logged in.",
        duration: 3000,
      });
      navigate("/profile");

    } catch (err: any) {
      console.error("Google sign-in failed:", err);
      const code = err?.code || "";
      const message = code === "auth/permission-denied-on-the-service" || code === "auth/api-key-not-valid"
        ? "Firebase blocked this request. Check the Firebase Web API key restrictions and enable Identity Toolkit API."
        : code === "auth/unauthorized-domain"
        ? "Add this Vercel domain to Firebase Authentication > Authorized domains."
        : code === "auth/operation-not-allowed"
        ? "Enable Google as a sign-in provider in Firebase Authentication."
        : code === "auth/popup-blocked"
        ? "Your browser blocked the Google sign-in popup. Allow pop-ups and retry."
        : err?.message || "Google sign-in failed.";
      toast.error(message, { duration: 6500 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen min-h-screen flex items-center justify-center p-5 sm:p-8">
      <div className="auth-orbit auth-orbit-one" /><div className="auth-orbit auth-orbit-two" />
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.65, ease: "easeOut" }}>
      <Card className="auth-card p-7 sm:p-9 rounded-[2rem] w-full animate-fade-in">
        <div className="auth-brand-mark"><Play className="w-5 h-5 fill-current" /></div>
        <p className="text-center text-[10px] tracking-[.32em] uppercase text-primary font-bold mb-3">AnimeFlow / Member access</p>
        <h1 className="text-3xl sm:text-4xl font-black mb-2 text-center tracking-tight">Welcome back<span className="text-primary">.</span></h1>
        <p className="text-sm text-muted-foreground text-center mb-8">Your next episode is waiting.</p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>

          <motion.div whileHover={{ scale: loading ? 1 : 1.015 }} whileTap={{ scale: 0.985 }}><Button type="submit" variant="hero" className="w-full h-12 rounded-xl shadow-lg shadow-primary/20" disabled={loading}>{loading ? "Signing in..." : <>Sign In <ArrowRight className="ml-2 h-4 w-4" /></>}</Button></motion.div>
        </form>

        <Button
          variant="outline"
          className="w-full mt-3 h-12 rounded-xl flex items-center justify-center gap-2 border-border/80 bg-background/40 hover:bg-primary/5 hover:border-primary/40 transition-all duration-300"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <span className="text-red-500 font-bold text-lg">G</span>
          Sign In with Google
        </Button>

        <p className="text-center text-sm mt-6 text-muted-foreground">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-primary font-semibold hover:underline">Sign Up</Link>
        </p>
        <div className="mt-7 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[.18em] text-muted-foreground/70"><Sparkles className="h-3 w-3 text-primary" /> A better way to discover anime</div>
      </Card>
      </motion.div>
    </div>
  );
}