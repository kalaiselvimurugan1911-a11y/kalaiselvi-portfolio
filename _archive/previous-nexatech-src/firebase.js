import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAwIk1R_NNFNzTnbf3nvTpLHv_TFv8xse4",
  authDomain: "nexatech-3feb5.firebaseapp.com",
  projectId: "nexatech-3feb5",
  databaseURL: "https://nexatech-3feb5-default-rtdb.firebaseio.com",
  storageBucket: "nexatech-3feb5.firebasestorage.app",
  messagingSenderId: "1027021583291",
  appId: "1:1027021583291:web:f0d4ae922fecab2f044a9e",
  measurementId: "G-V3W0C0SJS1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
