import { getAuth, GoogleAuthProvider } from "firebase/auth";
import type { Auth } from "firebase/auth";
import app from "./app";

// Initialize Auth only when Firebase is configured via environment variables
const auth: Auth | null = app ? getAuth(app) : null;
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };