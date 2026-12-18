import { auth, db } from "@/lib/firebase";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

export const registerUser = async (email: string, password: string, name: string) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    name,
    email: user.email || email,
    role: "user",
    banned: false,
    createdAt: serverTimestamp(),
  });

  return user;
};

export const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;
  const userRef = doc(db, "users", user.uid);
  const existing = await getDoc(userRef);

  if (existing.exists()) {
    await updateDoc(userRef, {
      name: user.displayName || existing.data().name || "",
      email: user.email || existing.data().email || "",
    });
  } else {
    await setDoc(userRef, {
      uid: user.uid,
      name: user.displayName || "",
      email: user.email || "",
      role: "user",
      banned: false,
      createdAt: serverTimestamp(),
    });
  }

  return user;
};
