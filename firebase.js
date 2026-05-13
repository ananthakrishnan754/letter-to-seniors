// Firebase configuration and initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Placeholder config - User should replace with actual one
const firebaseConfig = {
  apiKey: "AIzaSyCERBqOpgK8GeeUuo6LGHw9JVfsgSKQ8Fk",
  authDomain: "letters-to-seniors.firebaseapp.com",
  projectId: "letters-to-seniors",
  storageBucket: "letters-to-seniors.firebasestorage.app",
  messagingSenderId: "30191564487",
  appId: "1:30191564487:web:8af00c46e7ea9155f070e2",
  measurementId: "G-DTS9873JZX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
