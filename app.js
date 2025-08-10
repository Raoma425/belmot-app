// Firebaseのapp初期化は必要（Firebase AuthenticationやAnalyticsのみ使う場合など）
// もしFirebase自体使わないなら、この初期化も不要です
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";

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

// --------- 固定商品リスト ----------
const products = [
  { id: 'prod1', name: 'え〜？〇〇君かわいソーセージ', price: 30 },
  { id: 'prod2', name: '何もしないからウチ来ナッツ', price: 30 },
  { id: 'prod3', name: '今日のことは皆にはない焼酎', price: 50 },
  { id: 'prod4', name: '彼女さん束縛するんだワイン', price: 50 },
  { id: 'prod5', name: '私だったらそんなことしなウイスキー', price: 50 },
  { id: 'prod6', name: 'どしたん？話聞こカクテル', price: 50 },
  { id: 'prod7', name: 'ベルモット シャンパン', price: 100 },
  { id: 'prod8', name: 'ベルモット シャンパンロゼ', price: 500 },
  { id: 'prod9', name: 'ベルモット シャンパンブラック', price: 1000 },
  { id: 'prod10', name: 'ベルモット シャンパンタワー', price: 10000 },
];

// --------- 席データ管理 ---------
const seatCount = 10;
let seats = {};  // key: seatId, value: seat情報オブジェクト
let timers = {};
let selectedSeatId = null;

// DOM取得
const seatGrid = document.getElementById("seatGrid");
const productListContainer = document.getElementById("productListContainer");
const purchaseModal = document.getElementById("purchaseModal");
const castModal = document.getElementById("castModal");
const seatDetailModal = document.getElementById("seatDetailModal");
const castNameInput = document.getElementById("castNameInput");
const castOkBtn = document.getElementById("castOkBtn");
const castCancelBtn = document.getElementById("castCancelBtn");
const seatDetailTitle = document.getElementById("seatDetailTitle");
const remainingTimeSpan = document.getElementById("remainingTime");
const totalPriceSpan = document.getElementById("totalPrice");
const extendBtn = document.getElementById("extendBtn");
const addProductBtn = document.getElementById("addProductBtn");
const resetSeatBtn = document.getElementById("resetSeatBtn");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const purchaseConfirmBtn = document.getElementById("purchaseConfirmBtn");
const purchaseCancelBtn = document.getElementById("purchaseCancelBtn");

// 初期化：席カードを生成
function initSeats() {
  for (let i = 1; i <= seatCount; i++) {
    seats[i] = {
      castName: null,
      type: null,
      startTime: null,
      remainingSeconds: 0,
      totalPrice: 0,
      purchases: [],
    };

    const seatCard = document.createElement("div");
    seatCard.className = "seat-card";
    seatCard.id = `seat-${i}`;
    seatCard.style.border = "1px solid #000";
    seatCard.style.padding = "10px";
    seatCard.style.backgroundColor = "#fff";
    seatCard.style.cursor = "pointer";
    seatCard.textContent = `席${i}`;
    seatCard.addEventListener("click", () => onSeatClick(i));
    seatGrid.appendChild(seatCard);
  }
}

function onSeatClick(seatId) {
  if (!seats[seatId].castName) {
    openCastModal(seatId);
  } else {
    openSeatDetailModal(seatId);
  }
}

// キャスト名入力モーダル関連
function openCastModal(seatId) {
  selectedSeatId = seatId;
  castNameInput.value = "";
  castModal.style.display = "flex";
}
castCancelBtn.addEventListener("click", () => {
  castModal.style.display = "none";
});
castOkBtn.addEventListener("click", () => {
  const name = castNameInput.value.trim();
  if (!name) {
    alert("キャスト名を入力してください");
    return;
  }
  const typeRadio = document.querySelector('input[name="castType"]:checked');
  const type = typeRadio ? typeRadio.value : "free";

  seats[selectedSeatId].castName = name;
  seats[selectedSeatId].type = type;
  seats[selectedSeatId].startTime = Date.now();
  seats[selectedSeatId].remainingSeconds = 600; // 10分
  seats[selectedSeatId].totalPrice = type === "nominate" ? 100 : 30;
  seats[selectedSeatId].purchases = [];

  updateSeatCard(selectedSeatId);
  castModal.style.display = "none";
  startTimer(selectedSeatId);
});

// 席カードの表示更新
function updateSeatCard(seatId) {
  const seat = seats[seatId];
  const seatCard = document.getElementById(`seat-${seatId}`);
  seatCard.textContent = `${seat.castName || `席${seatId}`}\n残り：${formatTime(seat.remainingSeconds)}`;
  seatCard.style.borderColor = getBorderColor(seat.remainingSeconds);
}

// タイマー開始
function startTimer(seatId) {
  if (timers[seatId]) clearInterval(timers[seatId]);

  timers[seatId] = setInterval(() => {
    if (seats[seatId].remainingSeconds > 0) {
      seats[seatId].remainingSeconds--;
      updateSeatCard(seatId);
      if (seatDetailModal.style.display === "flex" && selectedSeatId === seatId) {
        remainingTimeSpan.textContent = formatTime(seats[seatId].remainingSeconds);
        totalPriceSpan.textContent = seats[seatId].totalPrice;
      }
    } else {
      updateSeatCard(seatId);
      clearInterval(timers[seatId]);
    }
  }, 1000);
}

// 色枠制御
function getBorderColor(seconds) {
  if (seconds === 0) return "red";
  if (seconds <= 120) return "yellow";
  return "black";
}

// 時間フォーマット
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// 席詳細モーダル開く
function openSeatDetailModal(seatId) {
  selectedSeatId = seatId;
  const seat = seats[seatId];
  seatDetailTitle.textContent = seat.castName;
  remainingTimeSpan.textContent = formatTime(seat.remainingSeconds);
  totalPriceSpan.textContent = seat.totalPrice;
  seatDetailModal.style.display = "flex";
}

// 席詳細モーダル操作
extendBtn.addEventListener("click", () => {
  seats[selectedSeatId].remainingSeconds += 600;
  seats[selectedSeatId].totalPrice += 100; // 指名or延長は一律100円に修正するならここで変える
  updateSeatCard(selectedSeatId);
  remainingTimeSpan.textContent = formatTime(seats[selectedSeatId].remainingSeconds);
  totalPriceSpan.textContent = seats[selectedSeatId].totalPrice;
});

addProductBtn.addEventListener("click", () => {
  openPurchaseModal(selectedSeatId);
});

resetSeatBtn.addEventListener("click", () => {
  resetSeat(selectedSeatId);
  seatDetailModal.style.display = "none";
});

closeDetailBtn.addEventListener("click", () => {
  seatDetailModal.style.display = "none";
});

// 席リセット
function resetSeat(seatId) {
  seats[seatId] = {
    castName: null,
    type: null,
    startTime: null,
    remainingSeconds: 0,
    totalPrice: 0,
    purchases: [],
  };
  if (timers[seatId]) clearInterval(timers[seatId]);
  updateSeatCard(seatId);
}

// 商品購入モーダル開く
function openPurchaseModal(seatId) {
  selectedSeatId = seatId;
  productListContainer.innerHTML = "";

  products.forEach(p => {
    const div = document.createElement("div");
    div.style.marginBottom = "8px";
    div.innerHTML = `
      <label>
        <input type="checkbox" data-product-id="${p.id}" class="product-checkbox" />
        ${p.name} - ${p.price}円
      </label>
      数量: <input type="number" min="1" value="1" data-product-id="${p.id}" class="product-qty" style="width: 50px;" disabled>
    `;

    const checkbox = div.querySelector(".product-checkbox");
    const qtyInput = div.querySelector(".product-qty");
    checkbox.addEventListener("change", () => {
      qtyInput.disabled = !checkbox.checked;
      if (!checkbox.checked) qtyInput.value = 1;
    });

    productListContainer.appendChild(div);
  });

  purchaseModal.style.display = "flex";
}

// 商品購入確定処理
purchaseConfirmBtn.addEventListener("click", () => {
  const checkedProducts = [...document.querySelectorAll(".product-checkbox:checked")];
  let addPrice = 0;

  checkedProducts.forEach(checkbox => {
    const pid = checkbox.dataset.productId;
    const qtyInput = document.querySelector(`.product-qty[data-product-id="${pid}"]`);
    const qty = parseInt(qtyInput.value) || 1;
    const prod = products.find(p => p.id === pid);

    if (prod) {
      addPrice += prod.price * qty;  // ここが単価×数量の計算
      seats[selectedSeatId].purchases.push({ id: prod.id, name: prod.name, price: prod.price, qty });
    }
  });

  seats[selectedSeatId].totalPrice += addPrice;
  totalPriceSpan.textContent = seats[selectedSeatId].totalPrice;
  purchaseModal.style.display = "none";
  updateSeatCard(selectedSeatId);
});


// 商品購入キャンセル
purchaseCancelBtn.addEventListener("click", () => {
  purchaseModal.style.display = "none";
});

// 初期化呼び出し
initSeats();
