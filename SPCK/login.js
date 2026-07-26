import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  collection,
  addDoc,
  db,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  deleteDoc,
  onSnapshot,
} from "./firebase_config.js";

async function handleSignup() {
  // 1. Lấy email, password từ form người dùng nhập
  let email = document.getElementById("regEmail").value;
  let password = document.getElementById("regPassword").value;
  let username = document.getElementById("regUsername").value;
  let confirmPass = document.getElementById("confirmPassword").value;
  // 2. Đăng ký tài khoản + 3. Thông báo
  if (password === confirmPass) {
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // Signed up
        const user = userCredential.user;
        alert("Đăng ký thành công!");
        window.location.href = "dashboard.html";
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        // ..
        alert("Đăng ký thất bại");
      });  
  } else {
    alert("Mật khẩu không khớp!!!");
  }

  
}

window.handleSignup = handleSignup;

function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;


  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {

      // User đăng nhập thành công
      const user = userCredential.user;

      console.log("Login success!");

      // Lấy thông tin từ Authentication
      console.log("UID:", user.uid);
      console.log("Email:", user.email);

      alert("Đăng nhập thành công: " + user.email);

      // Chuyển trang
      window.location.href = "dashboard.html";

    })
    .catch((error) => {

      const errorCode = error.code;
      const errorMessage = error.message;

      console.log(errorCode);
      console.log(errorMessage);

      alert("Sai email hoặc mật khẩu!");
    });
}


window.handleSignin = login;
