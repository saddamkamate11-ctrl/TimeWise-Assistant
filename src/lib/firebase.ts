
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "timewise-assistant-hjmdy",
  appId: "1:613213239112:web:e6f550991900fc85f8e57d",
  storageBucket: "timewise-assistant-hjmdy.firebasestorage.app",
  apiKey: "AIzaSyBC641pMjdIIVw62GWu5TRXA77RUDmg9Rg",
  authDomain: "timewise-assistant-hjmdy.firebaseapp.com",
  messagingSenderId: "613213239112",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
