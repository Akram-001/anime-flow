import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { updateProfile, updateEmail, updatePassword } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const AccountSettings = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <h2 className="text-center text-xl font-bold">
            Please sign in to access your account settings.
          </h2>
        </div>
      </Layout>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      if (name.trim() && name.trim() !== user.displayName) {
        await updateProfile(user, { displayName: name.trim() });
        await updateDoc(doc(db, "users", user.uid), { name: name.trim() });
      }

      if (email.trim() && email.trim() !== user.email) {
        await updateEmail(user, email.trim());
        await updateDoc(doc(db, "users", user.uid), { email: email.trim() });
      }

      if (password) {
        if (password.length < 6) {
          setMessage("❌ Password must be at least 6 characters.");
          return;
        }
        await updatePassword(user, password);
        setPassword("");
      }

      setMessage("✅ Changes saved successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      setMessage("❌ " + message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <Card className="glass border p-6 max-w-lg mx-auto">
          <h1 className="text-2xl font-bold mb-4">Account Settings</h1>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-1">Display name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm mb-1">Email address</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm mb-1">New password</label>
              <Input
                type="password"
                placeholder="Leave blank to keep your current password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </Button>
            {message && <p role="status" className="text-center text-sm mt-2">{message}</p>}
            <p className="text-xs text-muted-foreground">
              Firebase may require you to sign in again when changing your email or password for security reasons.
            </p>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default AccountSettings;
