import { Layout } from "@/components/Layout";
import { User, Crown, Shield, Settings, LogOut, LogIn, UserPlus, Film, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";
import { EditProfileModal } from "@/components/EditProfileModal";
import { useFavorites } from "@/hooks/useFavorites";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type UserData = {
  role?: string;
  name?: string;
};

export const Profile = () => {
  const { user, logout, loading: authLoading } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [watchedCount, setWatchedCount] = useState(0);
  const { favorites } = useFavorites();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("animeFlow.watchHistory") || "[]");
      setWatchedCount(Array.isArray(saved) ? saved.length : 0);
    } catch {
      setWatchedCount(0);
    }
  }, []);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as UserData;
          setRole(data.role || "user");
        } else {
          setRole("user"); // fallback
        }
      } catch (err) {
        console.error("fetchUserRole", err);
        setRole("user");
      } finally {
        setLoading(false);
      }
    };
    fetchUserRole();
  }, [user]);

  if (authLoading) {
    return (
      <Layout>
        <section className="profile-page">
          <div className="profile-guest-card" aria-live="polite">
            <div className="profile-guest-icon"><User size={34} /></div>
            <h1>Loading your account…</h1>
            <p>Please wait while 97movie checks your sign-in status.</p>
          </div>
        </section>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <section className="profile-page">
          <div className="profile-guest-card">
            <div className="profile-guest-icon"><User size={34} /></div>
            <span className="profile-eyebrow">YOUR 97MOVIE ACCOUNT</span>
            <h1>Welcome to your profile</h1>
            <p>Sign in to manage your watchlist, track your episodes, and keep your favorites in one place.</p>
            <div className="profile-guest-actions">
              <Button asChild size="lg" variant="hero"><Link to="/login"><LogIn size={18}/> Sign In</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/signup"><UserPlus size={18}/> Create Account</Link></Button>
            </div>
            <div className="profile-guest-benefits">
              <span><Heart size={16}/> Save your favorites</span>
              <span><Film size={16}/> Track what you watch</span>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  // أي رتبة لها صلاحية وصول للداشبورد
  const hasDashboardAccess = ["owner", "founder", "admin", "moderator"].includes(role || "");

  return (
    <Layout>
      <div className="profile-page">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <Card className="glass border-primary/20 p-6 mb-8 profile-account-card">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center">
                  <User className="w-12 h-12 text-white" />
                </div>
                {/* زر التعديل */}
                <EditProfileModal />
              </div>

              <div className="text-center md:text-left flex-1">
                <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
                  <h1 className="text-2xl font-bold">{user.displayName || "User"}</h1>
                  {hasDashboardAccess && <Shield className="w-5 h-5 text-primary" />}
                </div>
                <p className="text-muted-foreground mb-2">{user.email}</p>
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    hasDashboardAccess
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary/20 text-secondary"
                  }`}>
                    {role ? role.charAt(0).toUpperCase() + role.slice(1) : "User"}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    UID: {user.uid}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card className="glass border-primary/20 p-6 text-center">
              <h3 className="text-2xl font-bold text-primary mb-2">{loading ? "…" : watchedCount}</h3>
              <p className="text-muted-foreground">Episodes Watched</p>
            </Card>
            <Card className="glass border-primary/20 p-6 text-center">
              <h3 className="text-2xl font-bold text-primary mb-2">{favorites.length}</h3>
              <p className="text-muted-foreground">Favorite Anime</p>
            </Card>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            {hasDashboardAccess && (
              <Button asChild variant="hero" className="w-full justify-start" size="lg">
                <Link to="/dashboard">
                  <Shield className="w-5 h-5 mr-3" />
                  Admin Dashboard
                </Link>
              </Button>
            )}

            <Button asChild variant="outline" className="w-full justify-start" size="lg">
              <Link to="/account-settings">
                <Settings className="w-5 h-5 mr-3" />
                Account Settings
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full justify-start" size="lg">
              <Link to="/vip">
                <Crown className="w-5 h-5 mr-3" />
                Upgrade to VIP
              </Link>
            </Button>

            {/* Sign Out */}
            <Button 
              variant="destructive" 
              className="w-full justify-start" 
              size="lg"
              onClick={logout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};