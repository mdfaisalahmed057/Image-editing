import { getStorage } from "firebase/storage";
import type { FirebaseStorage } from "firebase/storage";
import app from "./app";

const storage: FirebaseStorage = getStorage(app);

export { storage };