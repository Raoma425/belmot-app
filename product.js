// Firebase初期化
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCFBAP-9imHJ3qM9Frv-_qD3Je-TMnyD4I",
  authDomain: "belmot-88b1a.firebaseapp.com",
  projectId: "belmot-88b1a",
  storageBucket: "belmot-88b1a.firebasestorage.app",
  messagingSenderId: "1077174138530",
  appId: "1:1077174138530:web:0c6151c7f8bb5cf7f509fb",
  measurementId: "G-LGHTY33XW0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 座席ID取得
const params = new URLSearchParams(window.location.search);
const seatId = params.get("seat");

document.getElementById("seatInfo").textContent = `座席ID: ${seatId}`;

// フォーム送信
document.getElementById("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);

  if (!name || price <= 0) {
    alert("正しい商品名と価格を入力してください");
    return;
  }

  try {
    await addDoc(collection(db, "orders"), {
      seatId: seatId,
      name: name,
      price: price,
      createdAt: serverTimestamp()
    });
    alert("商品を登録しました！");
    document.getElementById("productForm").reset();
  } catch (error) {
    console.error("登録エラー:", error);
    alert("登録に失敗しました");
  }
});

// 戻るボタン
document.getElementById("backButton").addEventListener("click", () => {
  window.location.href = "index.html";
});
