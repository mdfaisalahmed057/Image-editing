import { getFirestore } from "firebase/firestore";
import type { Firestore } from "firebase/firestore";
import app from "./app";

const db: Firestore | null = app ? getFirestore(app) : null;

export { db };