const WHATSAPP_NUMBER = "8801897077510";

const products = [
  {
    id: 1,
    name: "গরান ফুলের মধু",
    price: 1650,
    icon: "🍯",
    desc: "সুন্দরবনের গরান ফুলের নির্যাস থেকে সংগ্রহ করা খাঁটি মধু। ১০০% প্রাকৃতিক, ঘন ও সুস্বাদু।"
  },
  {
    id: 2,
    name: "মিক্সড ফুলের মধু",
    price: 1550,
    icon: "🍯",
    desc: "বিভিন্ন প্রাকৃতিক ফুলের নির্যাস থেকে মৌমাছির সংগ্রহ করা মিক্সড ফুলের মধু। স্বাদ, ঘ্রাণ ও গুণে অনন্য।"
  },
  {
    id: 3,
    name: "গাছ পাকা তেঁতুল",
    price: 320,
    icon: "🌰",
    desc: "টক-মিষ্টি স্বাদের খাঁটি তেঁতুল। বাড়ানোর কোনো রাসায়নিক ছাড়াই প্রাকৃতিকভাবে পাকানো।"
  }
];

const taka = n => "৳" + Number(n).toLocaleString("bn-BD");
let currentProduct = null;

const list = document.getElementById("productList");
const modalEl = document.getElementById("orderModal");
const orderModal = new bootstrap.Modal(modalEl);
const qtyInput = document.getElementById("custQty");
const form = document.getElementById("orderForm");
const alertBox = document.getElementById("formAlert");

function renderProducts() {
  list.innerHTML = products.map(p => `
    <div class="col-md-6 col-lg-4">
      <div class="card product-card">
        <div class="product-img">${p.icon}</div>
        <div class="card-body d-flex flex-column">
          <h5 class="fw-bold">${p.name}</h5>
          <p class="text-muted small flex-grow-1">${p.desc}</p>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <span class="price">${taka(p.price)}</span>
            <button class="btn btn-honey btn-sm px-3 buy-btn" data-id="${p.id}">অর্ডার করুন</button>
          </div>
        </div>
      </div>
    </div>`).join("");
}

function getDelivery() {
  return Number(document.querySelector('input[name="delivery"]:checked').value);
}

function getQty() {
  return Math.max(1, parseInt(qtyInput.value) || 1);
}

function updateTotals() {
  const sub = currentProduct.price * getQty();
  const del = getDelivery();
  document.getElementById("subTotal").textContent = taka(sub);
  document.getElementById("deliveryShow").textContent = taka(del);
  document.getElementById("grandTotal").textContent = taka(sub + del);
}

list.addEventListener("click", e => {
  const btn = e.target.closest(".buy-btn");
  if (!btn) return;

  currentProduct = products.find(p => p.id == btn.dataset.id);
  document.getElementById("modalTitle").textContent = currentProduct.name;
  qtyInput.value = 1;
  alertBox.style.display = "none";
  updateTotals();
  orderModal.show();
});

qtyInput.addEventListener("input", updateTotals);
document.querySelectorAll('input[name="delivery"]').forEach(r =>
  r.addEventListener("change", updateTotals)
);

function validate(data) {
  if (!data.name) return "অনুগ্রহ করে আপনার নাম লিখুন।";
  if (!/^01[3-9]\d{8}$/.test(data.phone)) return "সঠিক মোবাইল নম্বর দিন (উদা: 017XXXXXXXX)।";
  if (!data.district) return "জেলা নির্বাচন করুন।";
  if (!data.thana) return "থানা/উপজেলার নাম লিখুন।";
  if (!data.address) return "সম্পূর্ণ ঠিকানা লিখুন।";
  return "";
}

function buildMessage(data) {
  const qty = getQty();
  const sub = currentProduct.price * qty;
  const del = getDelivery();
  const deliveryLabel = del === 60 ? "ঢাকার ভিতরে" : "ঢাকার বাইরে";

  return `🛒 *নতুন অর্ডার - মালেরঘর*

*পণ্য:* ${currentProduct.name}
*পরিমাণ:* ${qty} টি
*পণ্যের মূল্য:* ${taka(sub)}
*ডেলিভারি চার্জ (${deliveryLabel}):* ${taka(del)}
*সর্বমোট:* ${taka(sub + del)}

*ক্রেতার নাম:* ${data.name}
*মোবাইল:* ${data.phone}
*জেলা:* ${data.district}
*থানা/উপজেলা:* ${data.thana}
*ঠিকানা:* ${data.address}

*পেমেন্ট:* ক্যাশ অন ডেলিভারি`;
}

form.addEventListener("submit", e => {
  e.preventDefault();

  const data = {
    name: document.getElementById("custName").value.trim(),
    phone: document.getElementById("custPhone").value.trim(),
    district: document.getElementById("custDistrict").value,
    thana: document.getElementById("custThana").value.trim(),
    address: document.getElementById("custAddress").value.trim()
  };

  const error = validate(data);
  if (error) {
    alertBox.textContent = error;
    alertBox.style.display = "block";
    return;
  }

  alertBox.style.display = "none";

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(data))}`;
  window.open(url, "_blank");

  orderModal.hide();
  form.reset();
});

document.getElementById("floatWa").href =
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("আসসালামু আলাইকুম, আমি মালেরঘর থেকে জানতে চাই...")}`;

renderProducts();
