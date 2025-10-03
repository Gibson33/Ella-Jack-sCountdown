import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database"; // or getFirestore for Firestore

const firebaseConfig = {
  apiKey: "AIzaSyCSQNH_DM0RW_NmQx62SFp8xclxgn2_G44",
  authDomain: "ella-jack-chat.firebaseapp.com",
  databaseURL:
    "https://ella-jack-chat-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "ella-jack-chat",
  storageBucket: "ella-jack-chat.firebasestorage.app",
  messagingSenderId: "74857684071",
  appId: "1:74857684071:web:9fea70e167947bc88e08c2",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
