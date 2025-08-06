// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "pennywise-5qdxz",
  "appId": "1:994432957633:web:fa18bfb8d0ba2ffadb2840",
  "storageBucket": "pennywise-5qdxz.firebasestorage.app",
  "apiKey": "AIzaSyAnhQVV8_owyuxBmCimg-8rhlozPqwHV9k",
  "authDomain": "pennywise-5qdxz.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "994432957633"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);