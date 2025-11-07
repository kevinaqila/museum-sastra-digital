import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-storage.js";


const firebaseConfig = {
    apiKey: "AIzaSyA7XfQd-cuLvmD-Vx2mYeA3bn2ruLCmLC4",
    authDomain: "mading-digital-smp-25-surabaya.firebaseapp.com",
    projectId: "mading-digital-smp-25-surabaya",
    storageBucket: "mading-digital-smp-25-surabaya.firebasestorage.app",
    messagingSenderId: "1017334726335",
    appId: "1:1017334726335:web:139a617dff4fd98395d00a",
    measurementId: "G-SQ2QD0H8XZ"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };