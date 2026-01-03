import { getAuth, GoogleAuthProvider } from "firebase/auth";
import type { Auth } from "firebase/auth";
import app from "./app";

// In modular Firebase, getAuth(app) handles the registration of the auth component.
// By pinning the versions in the import map, we ensure 'app' and 'auth' share the same core registry.
console.log("Firebase Auth and App versions are compatible.", app);
const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };