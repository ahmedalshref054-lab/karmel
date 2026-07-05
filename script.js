let cart = [];
const shippingCost = 0; // شحن مجاني تماماً للعميل عند الشراء
const whatsappNumber = "201069086119"; // رقم الواتساب المخصص لاستلام الطلبات مع رمز الدولة الدولي

const productsData = {
    1: { name: 'المشاط الأحمر الأصلي', type: 'core', prices: { 'ربع كيلو': 150, 'نصف كيلو': 280 } },
    2: { name: 'مطحون السدر الطبيعي', type: 'core', prices: { 'ربع كيلو': 140, 'نصف كيلو': 260 } },
    3: { name: 'مطحون نواة التمر', type: 'core', prices: { 'ربع كيلو': 160, 'نصف كيلو': 300 } },
    4: { name: 'حناء بيور نقية', type: 'core', prices: { 'ربع كيلو': 130, 'نصف كيلو': 240 } },
    5: { name: 'بكج كرميل المتكامل للعناية الملكية', type: 'offer-1', prices: { 'ثابت': 490 } },
    6: { name: 'ثنائي التكثيف والتطويل التراثي', type: 'offer-2', prices: { 'ثابت': 240 } }
};

function handleSizeChange(id) {
    const select = document.getElementById(`size-select-${id}`);
    const selectedSize = select.value;
    const currentPrice = productsData[id].prices[selectedSize];
    
    document.getElementById(`price-display-${id}`).innerText = `${currentPrice} ج.م`;
    renderCardControls(id);
}

function triggerAddToCart(id) {
    const prod = productsData[id];
    let size = 'ثابت';
    if (prod.type === 'core') {
        size = document.getElementById(`size-select-${id}`).value;
    }
    const price = prod.prices[size];
    addToCart(id, prod.name, price, size);
}

function addToCart(id, name, price, size) {
    const cartKey = `${id}-${size}`;
    const existingItem = cart.find(item => item.cartKey === cartKey);
    
    if (!existingItem) {
        cart.push({ cartKey, id, name, price, size, quantity: 1 });
    } else {
        existingItem.quantity += 1;
    }
    updateInvoice();
    renderCardControls(id);
}

function changeQuantity(cartKey, amount) {
    const item = cart.find(item => item.cartKey === cartKey);
    if (!item) return;

    item.quantity += amount;
    const originalId = item.id;

    if (item.quantity <= 0) {
        removeItem(cartKey);
        return;
    }
    updateInvoice();
    renderCardControls(originalId);
}

function removeItem(cartKey) {
    const item = cart.find(i => i.cartKey === cartKey);
    const originalId = item ? item.id : null;
    
    cart = cart.filter(i => i.cartKey !== cartKey);
    updateInvoice();
    if (originalId) renderCardControls(originalId);
}

function renderCardControls(id) {
    const container = document.getElementById(`controls-container-${id}`);
    if (!container) return;

    const prod = productsData[id];
    let currentSize = 'ثابت';
    if (prod.type === 'core') {
        currentSize = document.getElementById(`size-select-${id}`).value;
    }
    
    const cartKey = `${id}-${currentSize}`;
    const item = cart.find(cartItem => cartItem.cartKey === cartKey);

    if (!item) {
        let btnClass = 'bg-emerald-600 hover:bg-emerald-700';
        if (prod.type === 'offer-1') btnClass = 'bg-amber-600 hover:bg-amber-700 text-xs font-bold py-2 px-3';
        if (prod.type === 'offer-2') btnClass = 'bg-orange-600 hover:bg-orange-700 text-xs font-bold py-2 px-3';

        const labelText = id <= 4 ? 'إضافة هذا المنتج إلى الفاتورة' : 'إضافة العرض إلى الفاتورة';

        container.innerHTML = `
            <button onclick="triggerAddToCart(${id})" class="w-full ${btnClass} text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all cursor-pointer text-center">
                ${labelText}
            </button>
        `;
        return;
    }

    container.innerHTML = `
        <div class="flex items-center justify-between border-2 border-emerald-600 rounded-xl overflow-hidden bg-white w-full p-0.5">
            <button onclick="changeQuantity('${cartKey}', -1)" class="px-4 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-lg cursor-pointer select-none transition-colors">-</button>
            <div class="text-center">
                <span class="block font-bold text-emerald-950 text-xs">${item.quantity} في الفاتورة</span>
            </div>
            <button onclick="changeQuantity('${cartKey}', 1)" class="px-4 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-lg cursor-pointer select-none transition-colors">+</button>
        </div>
    `;
}

function updateInvoice() {
    const tbody = document.getElementById('invoice-items');
    const emptyMessage = document.getElementById('empty-cart-message');
    const cartCountBadge = document.getElementById('cart-count');
    
    tbody.innerHTML = '';
    
    if (cart.length === 0) {
        emptyMessage.classList.remove('hidden');
        cartCountBadge.innerText = '0 منتجات';
        document.getElementById('subtotal-price').innerText = '0 ج.م';
        document.getElementById('shipping-price').innerHTML = `<span class="text-emerald-600 font-bold">مجاني 🔥</span>`;
        document.getElementById('total-price').innerText = '0 ج.م';
        return;
    }

    emptyMessage.classList.add('hidden');
    let subtotal = 0;
    let totalItems = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        totalItems += item.quantity;

        const tr = document.createElement('tr');
        tr.className = 'border-b border-gray-50/50 hover:bg-gray-50/30 text-xs md:text-sm';
        tr.innerHTML = `
            <td class="py-3 font-semibold text-gray-900 max-w-[120px] md:max-w-none truncate">${item.name}</td>
            <td class="py-3 text-center text-gray-500 font-medium">${item.size === 'ثابت' ? 'عرض خاص' : item.size}</td>
            <td class="py-3 text-center text-gray-600">${item.price} ج.م</td>
            <td class="py-3 text-center font-bold text-gray-800">${item.quantity}</td>
            <td class="py-3 text-center font-bold text-emerald-800">${itemTotal} ج.م</td>
            <td class="py-3 text-center">
                <button onclick="removeItem('${item.cartKey}')" class="text-red-500 hover:text-red-700 font-bold cursor-pointer transition-colors text-lg">×</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    cartCountBadge.innerText = `${totalItems} منتجات`;
    document.getElementById('subtotal-price').innerText = `${subtotal} ج.م`;
    document.getElementById('shipping-price').innerHTML = `<span class="text-emerald-600 font-bold">مجاني 🔥</span>`;
    document.getElementById('total-price').innerText = `${subtotal + shippingCost} ج.م`;
}

function handleSubmit(event) {
    event.preventDefault();
    if (cart.length === 0) {
        alert('عذراً، لا يمكنك إتمام الطلب وفاتورتك فارغة. يرجى إضافة منتجات أولاً!');
        return;
    }

    const name = document.getElementById('client-name').value;
    const phone = document.getElementById('client-phone').value;
    const address = document.getElementById('client-address').value;

    let message = `*طلب جديد من متجر Karmel 🌿*\n\n`;
    message += `👤 *بيانات العميل:*\n`;
    message += `• *الاسم:* ${name}\n`;
    message += `• *الهاتف:* ${phone}\n`;
    message += `• *العنوان:* ${address}\n\n`;
    message += `📦 *تفاصيل المنتجات والطلبية:*\n`;

    let subtotal = 0;
    cart.forEach((item, index) => {
        const totalItemPrice = item.price * item.quantity;
        subtotal += totalItemPrice;
        const sizeInfo = item.size === 'ثابت' ? 'عرض خاص' : item.size;
        message += `${index + 1}. *${item.name}*\n`;
        message += `   - الحجم: ${sizeInfo}\n`;
        message += `   - الكمية: ${item.quantity}\n`;
        message += `   - السعر: ${totalItemPrice} ج.م\n`;
        message += `-------------------------\n`;
    });

    message += `\n💰 *الحساب الإجمالي للفاتورة:*\n`;
    message += `• إجمالي المنتجات: ${subtotal} ج.م\n`;
    message += `• مصاريف الشحن: مجاني (50 ج.م في حال رفض الاستلام فقط)\n`;
    message += `• *الإجمالي النهائي:* ${subtotal + shippingCost} ج.م\n`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
}