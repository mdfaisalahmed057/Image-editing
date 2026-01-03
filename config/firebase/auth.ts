import { getAuth, GoogleAuthProvider } from "firebase/auth";
import type { Auth } from "firebase/auth";
import app from "./app";

// Initializing the Auth instance using the shared Firebase App core.
// The getAuth(app) call registers the auth component within the internal Firebase registry.
const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };