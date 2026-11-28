import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDkM6t7ybXVZCIfVXXwfcQR46wd1CwtyOA",
  authDomain: "cloth-tracer.firebaseapp.com",
  projectId: "cloth-tracer",
  storageBucket: "cloth-tracer.firebasestorage.app",
  messagingSenderId: "1000311982613",
  appId: "1:1000311982613:web:ba912b3e1ab9ff4dc09c1c"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();