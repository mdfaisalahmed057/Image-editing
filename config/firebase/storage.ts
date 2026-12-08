import { getStorage } from "firebase/storage";
import type { FirebaseStorage } from "firebase/storage";
import app from "./app";

const storage: FirebaseStorage | null = app ? getStorage(app) : null;

export { storage };