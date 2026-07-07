// قاعدة بيانات المنتجات بالأسعار والتعديلات الجديدة لحجم 250 جرام والعروض
const productsDatabase = {
    1: { name: "السدر المطحون منفرد", size: "250 جرام", price: 350 },
    2: { name: "المشاط الأحمر منفرد", size: "250 جرام", price: 599 },
    3: { name: "مطحون نواة التمر منفرد", size: "250 جرام", price: 250 },
    4: { name: "الحنة النبيلة بيور منفرد", size: "250 جرام", price: 250 },
    5: { name: "عرض (المشاط + السدر)", size: "عبوتين × 250ج", price: 799 },
    6: { name: "عرض (الحنة + السدر)", size: "عبوتين × 250ج", price: 500 },
    7: { name: "عرض (المشاط + الحنة)", size: "عبوتين × 250ج", price: 699 },
    8: { name: "عرض (المشاط + نواة التمر)", size: "عبوتين × 250ج", price: 699 },
    9: { name: "عرض (نواة التمر + السدر)", size: "عبوتين × 250ج", price: 500 },
    10: { name: "عرض (الحنة + نواة التمر)", size: "عبوتين × 250ج", price: 350 },
    11: { name: "المجموعة الملكية الكاملة (+ زيت روزماري هدية)", size: "4 عبوات + هدية", price: 1100 }
};

// سلة المشتريات الفارغة في البداية
let cart = {};

// دالة إضافة منتج أو عرض للسلة
function triggerAddToCart(productId) {
    const prod = productsDatabase[productId];
    if (cart[productId]) {
        cart[productId].qty += 1;
    } else {
        cart[productId] = { name: prod.name, size: prod.size, price: prod.price, qty: 1 };
    }
    updateDOM();
}

// دالة تعديل الكميات (+ أو -)
function changeQty(productId, amount) {
    if (!cart[productId]) return;
    cart[productId].qty += amount;
    if (cart[productId].qty <= 0) {
        delete cart[productId];
    }
    updateDOM();
}

// دالة حذف منتج بالكامل
function removeProduct(productId) {
    if (cart[productId]) {
        delete cart[productId];
        updateDOM();
    }
}

// دالة تحديث جدول الفاتورة والأسعار المعروضة في الشاشة
function updateDOM() {
    const itemsContainer = document.getElementById("invoice-items");
    const emptyMsg = document.getElementById("empty-cart-message");
    itemsContainer.innerHTML = "";
    
    let totalItemsCount = 0;
    let subtotal = 0;
    const keys = Object.keys(cart);

    if (keys.length === 0) {
        emptyMsg.style.display = "block";
    } else {
        emptyMsg.style.display = "none";
        keys.forEach(id => {
            const item = cart[id];
            totalItemsCount += item.qty;
            const itemTotal = item.price * item.qty;
            subtotal += itemTotal;

            const row = document.createElement("tr");
            row.className = "border-b border-gray-50 text-xs font-semibold text-gray-700";
            row.innerHTML = `
                <td class="py-3 text-right font-bold text-emerald-950">${item.name}</td>
                <td class="py-3 text-center text-gray-500">${item.size}</td>
                <td class="py-3 text-center">${item.price} ج</td>
                <td class="py-3 text-center">
                    <div class="flex items-center justify-center gap-1.5">
                        <button onclick="changeQty(${id}, -1)" class="w-5 h-5 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600">-</button>
                        <span class="w-6 text-center text-sm font-bold text-emerald-900">${item.qty}</span>
                        <button onclick="changeQty(${id}, 1)" class="w-5 h-5 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600">+</button>
                    </div>
                </td>
                <td class="py-3 text-center font-bold text-emerald-800">${itemTotal} ج</td>
                <td class="py-3 text-center">
                    <button onclick="removeProduct(${id})" class="text-red-500 hover:text-red-700 text-base">🗑️</button>
                </td>
            `;
            itemsContainer.appendChild(row);
        });
    }

    document.getElementById("cart-count").innerText = `${totalItemsCount} منتجات`;
    document.getElementById("invoice-cart-count").innerText = `${totalItemsCount} منتجات`;
    document.getElementById("subtotal-price").innerText = `${subtotal} ج`;
    document.getElementById("total-price").innerText = `${subtotal} ج`;
}

// دالة إرسال البيانات النهائية والطلب عبر الواتساب عند الضغط على زر التأكيد
function handleSubmit(e) {
    e.preventDefault();
    const keys = Object.keys(cart);
    if (keys.length === 0) {
        alert("برجاء إضافة منتج واحد على الأقل إلى الفاتورة أولاً!");
        return;
    }

    const name = document.getElementById("client-name").value.trim();
    const phone = document.getElementById("client-phone").value.trim();
    const address = document.getElementById("client-address").value.trim();

    let itemsText = "";
    let finalPrice = 0;
    keys.forEach(id => {
        const item = cart[id];
        itemsText += `- ${item.name} (${item.size}) | العدد: ${item.qty} | بسعر: ${item.price * item.qty} ج\n`;
        finalPrice += item.price * item.qty;
    });

    const textMessage = `طلب جديد من متجر كرميل ✨\n\n` +
                        `👤 بيانات العميل:\n` +
                        `• الاسم: ${name}\n` +
                        `• الهاتف: ${phone}\n` +
                        `• العنوان: ${address}\n\n` +
                        `🛒 تفاصيل الفاتورة:\n${itemsText}\n` +
                        `🚚 الشحن: مجاني\n` +
                        `💰 الإجمالي النهائي: ${finalPrice} ج التوصيل لباب البيت!`;

    const whatsappUrl = `https://wa.me/201069086119?text=${encodeURIComponent(textMessage)}`;
    window.open(whatsappUrl, '_blank');
}