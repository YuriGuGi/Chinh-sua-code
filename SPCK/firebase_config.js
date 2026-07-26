// firebase-config.js

// ====================== IMPORT FIREBASE ======================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js"

// Authentication
import {
    getAuth,
    createUserWithEmailAndPassword, // đăng ký tài khoản
    signInWithEmailAndPassword, // đăng nhập bằng email và mật khẩu
    signOut, // đăng xuất
    onAuthStateChanged, // theo dõi trạng thái đăng nhập
    GoogleAuthProvider, // nhà cung cấp đăng nhập Google
    signInWithPopup // đăng nhập bằng popup (Google)
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js"

// Firestore
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    setDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    where,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js"


// ====================== FIREBASE CONFIG ======================
const firebaseConfig = {
  apiKey: "AIzaSyD3Z5jvs_41D1IU_1q4ycC8tzG9VnFbioQ",
  authDomain: "yuri-deptraivl.firebaseapp.com",
  projectId: "yuri-deptraivl",
  storageBucket: "yuri-deptraivl.firebasestorage.app",
  messagingSenderId: "315061292759",
  appId: "1:315061292759:web:9033e24a49ea5b9ffa6a92",
  measurementId: "G-BSG85NG4JQ"
};


// ====================== INITIALIZE ======================
const app = initializeApp(firebaseConfig)


// ====================== AUTH ======================
const auth = getAuth(app)


// ====================== FIRESTORE ======================
const db = getFirestore(app)


// ====================== EXPORT ======================
export {
    app,

    // Auth
    auth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,

    // Firestore
    db,
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    setDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    where,
    orderBy,
    serverTimestamp
}
