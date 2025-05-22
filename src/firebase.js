import { initializeApp } from "firebase/app";
import {
  getAuth,
} from "firebase/auth";

// ✅ Firebase config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// ✅ Initialize app and auth
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// ✅ Verify OTP
export const verifyOTP = async (otp) => {
  if (!window.confirmationResult) {
    throw new Error("No OTP request in progress. Please request OTP again.");
  }

  try {
    const result = await window.confirmationResult.confirm(otp);
    return result;
  } catch (error) {
    console.error("❌ Error verifying OTP:", error);
    throw error;
  }
};
