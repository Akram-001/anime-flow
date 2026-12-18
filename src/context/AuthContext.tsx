import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function syncUserProfile(user: User, name?: string) {
  try {
    const ref = doc(db, "users", user.uid);
    const snapshot = await getDoc(ref);
    if (snapshot.exists()) {
      if (snapshot.data()?.banned === true) {
        await signOut(auth);
        throw new Error("This account has been disabled. Contact the site administrator.");
      }
      return;
    }

    await setDoc(ref, {
      uid: user.uid,
      name: name || user.displayName || "",
      email: user.email || "",
      role: "user",
      banned: false,
      createdAt: serverTimestamp(),
    });
  } catch (error: any) {
    if (error?.message?.includes("account has been disabled")) throw error;
    // Firebase Authentication is the source of truth for sign-in. A Firestore
    // profile/rules issue must not strand a user after valid credentials.
    console.error("Account profile sync failed:", error);
  }
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    setPersistence(auth, browserLocalPersistence)
      .catch((error) => console.error("Firebase persistence setup failed:", error))
      .then(() => {
        if (!active) return;
        unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
          if (!active) return;
          if (!currentUser) {
            setUser(null);
            setLoading(false);
            return;
          }
          try {
            const profile = await getDoc(doc(db, "users", currentUser.uid));
            if (profile.exists() && profile.data()?.banned === true) {
              await signOut(auth);
              if (active) setUser(null);
              return;
            }
          } catch (error) {
            // Firestore profile reads must not erase a valid Firebase Auth session.
            console.error("Could not verify account profile:", error);
          }
          if (active) setUser(currentUser);
          if (active) setLoading(false);
        });
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await syncUserProfile(credential.user);
    setUser(credential.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(credential.user, { displayName: name.trim() });
    await syncUserProfile(credential.user, name.trim());
    setUser(credential.user);
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const credential = await signInWithPopup(auth, provider);
    await syncUserProfile(credential.user);
    setUser(credential.user);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
