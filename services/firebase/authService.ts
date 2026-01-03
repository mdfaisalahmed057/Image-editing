import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  signInWithPopup,
  updateProfile,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink
} from "firebase/auth";
import { auth, googleProvider } from "../../config/firebase/auth";
import { db } from "../../config/firebase/db";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { COLLECTIONS } from "../../schema/appSchema";

/**
 * Session Cookie Utility
 * Sets a cookie that expires in 7 days to track manual session expiration
 */
export const setSessionCookie = (uid: string) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 days
  document.cookie = `pf_session_active=true; expires=${expires.toUTCString()}; path=/; SameSite=Strict`;
  document.cookie = `pf_uid=${uid}; expires=${expires.toUTCString()}; path=/; SameSite=Strict`;
};

export const clearSessionCookies = () => {
  document.cookie = "pf_session_active=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  document.cookie = "pf_uid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
};

export const hasValidSessionCookie = () => {
  return document.cookie.split(';').some((item) => item.trim().startsWith('pf_session_active='));
};

/**
 * Handle user registration and profile creation
 */
export const signup = async (email: string, pass: string, name: string) => {
  const res = await createUserWithEmailAndPassword(auth, email, pass);
  await updateProfile(res.user, { displayName: name });
  
  await setDoc(doc(db, COLLECTIONS.USERS, res.user.uid), {
    uid: res.user.uid,
    email,
    displayName: name,
    createdAt: Date.now(),
    lastLogin: Date.now()
  });
  
  setSessionCookie(res.user.uid);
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
  
  setSessionCookie(res.user.uid);
  return res.user;
};

/**
 * Passwordless (Magic Link) Logic
 */
export const sendMagicLink = async (email: string) => {
  const actionCodeSettings = {
    url: window.location.origin + window.location.pathname + '#/auth', // Return to AuthPage
    handleCodeInApp: true,
  };
  await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  window.localStorage.setItem('emailForSignIn', email);
};

export const completeMagicLinkSignIn = async () => {
  if (isSignInWithEmailLink(auth, window.location.href)) {
    let email = window.localStorage.getItem('emailForSignIn');
    if (!email) {
      email = window.prompt('Please provide your email for confirmation');
    }
    if (email) {
      const result = await signInWithEmailLink(auth, email, window.location.href);
      window.localStorage.removeItem('emailForSignIn');
      setSessionCookie(result.user.uid);
      return result.user;
    }
  }
  return null;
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
  
  setSessionCookie(res.user.uid);
  return res.user;
};

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);

export const logout = async () => {
  await signOut(auth);
  clearSessionCookies();
};