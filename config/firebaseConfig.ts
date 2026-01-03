import app from "./firebase/app";
import { auth, googleProvider } from "./firebase/auth";
import { db } from "./firebase/db";
import { storage } from "./firebase/storage";

export { app, auth, db, storage, googleProvider };
export default app;