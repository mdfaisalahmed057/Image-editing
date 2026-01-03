import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { auth, googleProvider } from "../../config/firebase/auth";
import { db } from "../../config/firebase/db";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { COLLECTIONS } from "../../schema/appSchema";

/**
 * Handle user registration and profile creation
 */
export const signup = async (email: string, pass: string, name: string) => {
  const res = await createUserWithEmailAndPassword(auth, email, pass);
  await updateProfile(res.user, { displayName: name });
  
  // Create user record in Firestore
  await setDoc(doc(db, COLLECTIONS.USERS, res.user.uid), {
    uid: res.user.uid,
    email,
    displayName: name,
    createdAt: Date.now(),
    lastLogin: Date.now()
  });
  
  return res.user;
};

/**
 * Handle email/password login
 */
export const login = async (email: string, pass: string) => {
  const res = await signInWithEmailAndPassword(auth, email, pass);
  await setDoc(doc(db, COLLECTIONS.USERS, res.user.uid), {
    lastLogin: Date.now()
  }, { merge: true });
  return res.user;
};

/**
 * Handle Google Sign-in
 */
export const loginWithGoogle = async () => {
  const res = await signInWithPopup(auth, googleProvider);
  const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, res.user.uid));
  
  if (!userDoc.exists()) {
    await setDoc(doc(db, COLLECTIONS.USERS, res.user.uid), {
      uid: res.user.uid,
      email: res.user.email,
      displayName: res.user.displayName,
      photoURL: res.user.photoURL,
      createdAt: Date.now(),
      lastLogin: Date.now()
    });
  }
  return res.user;
};

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);

export const logout = () => signOut(auth);