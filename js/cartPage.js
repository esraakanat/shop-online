// ============================================
// ملف صفحة السلة - CartPage.js
// يحتوي على جميع دوال صفحة السلة
// ============================================

// 🔹 تحميل و عرض عناصر السلة
function loadCartItems() {
  const cart = getCart();
  const cartItemsContainer = document.getElementById('cart-items');
  const emptyCartMessage = document.getElementById('empty-cart-message');
  const cartActions = document.getElementById('cart-actions');
  const checkoutBtn = document.getElementById('checkout-btn');
  
  if (!cartItemsContainer) return;
  
  // إذا كانت السلة فارغة
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '';
    emptyCartMessage.classList.remove('hidden');
    cartActions.classList.add('hidden');
    checkoutBtn.style.pointerEvents = 'none';
    checkoutBtn.style.opacity = '0.5';
    updateCartSummary(0);
    return;
  }
  
  // إذا كانت السلة تحتوي على منتجات
  emptyCartMessage.classList.add('hidden');
  cartActions.classList.remove('hidden');
  checkoutBtn.style.pointerEvents = 'auto';
  checkoutBtn.style.opacity = '1';
  
  cartItemsContainer.innerHTML = cart.map(item => `
    <tr class="pb-4 border-b border-gray-line cart-item-row" data-product-id="${item.id}">
      <td class="px-1 py-4">
        <div class="flex items-center flex-col sm:flex-row text-center sm:text-left">
          <img class="cart-product-image h-16 w-16 md:h-24 md:w-24 sm:mr-8 mb-4 sm:mb-0 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity" 
               src="${item.thumbnail}" 
               alt="${item.title}"
               data-product-id="${item.id}">
          <p class="cart-product-title text-sm md:text-base md:font-semibold cursor-pointer hover:text-primary transition-colors" 
             data-product-id="${item.id}">${item.title}</p>
        </div>
      </td>
      <td class="px-1 py-4 text-center">
        <span class="item-price">$${item.price.toFixed(2)}</span>
      </td>
      <td class="px-1 py-4 text-center">
        <div class="flex items-center justify-center">
          <button class="cart-decrement border border-primary bg-primary text-white hover:bg-transparent hover:text-primary rounded-full w-10 h-10 flex items-center justify-center" 
                  data-product-id="${item.id}">-</button>
          <p class="quantity text-center w-8 mx-2">${item.quantity}</p>
          <button class="cart-increment border border-primary bg-primary text-white hover:bg-transparent hover:text-primary rounded-full w-10 h-10 flex items-center justify-center" 
                  data-product-id="${item.id}">+</button>
        </div>
      </td>
      <td class="px-1 py-4 text-right">
        <span class="item-total">$${(item.price * item.quantity).toFixed(2)}</span>
      </td>
      <td class="px-1 py-4 text-center">
        <button class="remove-item text-red-500 hover:text-red-700 font-semibold" 
                data-product-id="${item.id}">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
  
  // إضافة event listeners للأزرار
  setupCartItemButtons();
  
  // تحديث الملخص
  updateCartSummary();
}

// 🔹 إعداد أزرار عناصر السلة
function setupCartItemButtons() {
  // أزرار زيادة الكمية
  document.querySelectorAll('.cart-increment').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(btn.getAttribute('data-product-id'));
      const cart = getCart();
      const item = cart.find(i => i.id === productId);
      
      if (item) {
        updateCartQuantity(productId, item.quantity + 1);
        loadCartItems();
      }
    });
  });
  
  // أزرار تقليل الكمية
  document.querySelectorAll('.cart-decrement').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(btn.getAttribute('data-product-id'));
      const cart = getCart();
      const item = cart.find(i => i.id === productId);
      
      if (item && item.quantity > 1) {
        updateCartQuantity(productId, item.quantity - 1);
        loadCartItems();
      }
    });
  });
  
  // أزرار حذف المنتج
  document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(btn.getAttribute('data-product-id'));
      removeFromCart(productId);
      loadCartItems();
    });
  });
  
  // روابط الصور للانتقال لصفحة التفاصيل
  document.querySelectorAll('.cart-product-image').forEach(img => {
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = parseInt(img.getAttribute('data-product-id'));
      loadPage('products/details', productId);
    });
  });
  
  // روابط العناوين للانتقال لصفحة التفاصيل
  document.querySelectorAll('.cart-product-title').forEach(title => {
    title.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = parseInt(title.getAttribute('data-product-id'));
      loadPage('products/details', productId);
    });
  });
}

// 🔹 تحديث ملخص السلة
function updateCartSummary() {
  const cart = getCart();
  const subtotal = getCartTotal();
  const taxes = subtotal * 0.1; // 10% ضريبة
  const shipping = subtotal > 100 ? 0 : 5; // شحن مجاني للطلبات فوق $100
  const total = subtotal + taxes + shipping;
  
  const subtotalEl = document.getElementById('cart-subtotal');
  const taxesEl = document.getElementById('cart-taxes');
  const shippingEl = document.getElementById('cart-shipping');
  const totalEl = document.getElementById('cart-total');
  
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (taxesEl) taxesEl.textContent = `$${taxes.toFixed(2)}`;
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// 🔹 تفريغ السلة
function setupEmptyCartButton() {
  const emptyCartBtn = document.getElementById('empty-cart-btn');
  if (emptyCartBtn) {
    emptyCartBtn.addEventListener('click', () => {
     
        clearCart();
        loadCartItems();
      
    });
  }
}

// 🔹 تحديث السلة
function setupUpdateCartButton() {
  const updateCartBtn = document.getElementById('update-cart-btn');
  if (updateCartBtn) {
    updateCartBtn.addEventListener('click', () => {
      loadCartItems();
     
    });
  }
}

// 🔹 تطبيق كوبون الخصم
function setupCouponButton() {
  const applyCouponBtn = document.getElementById('apply-coupon');
  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
      const couponCode = document.getElementById('coupon-code').value.trim();
      if (couponCode) {
        // هنا يمكن إضافة منطق التحقق من الكوبون
        alert(`Coupon code "${couponCode}" applied! (This is a demo)`);
      } else {
        alert('Please enter a coupon code');
      }
    });
  }
}

// 🔹 تحديث dropdown السلة في النافبار
function updateCartDropdown() {
  const cart = getCart();
  const dropdownItems = document.getElementById('cart-dropdown-items');
  
  if (!dropdownItems) return;
  
  if (cart.length === 0) {
    dropdownItems.innerHTML = '<p class="text-center text-gray-500 py-4">Your cart is empty</p>';
    return;
  }
  
  dropdownItems.innerHTML = cart.slice(0, 3).map(item => `
    <div class="flex items-center justify-between pb-4 border-b border-gray-line">
      <div class="flex items-center">
        <img src="${item.thumbnail}" alt="${item.title}" class="h-12 w-12 object-cover rounded mr-2">
        <div>
          <p class="font-semibold text-sm">${item.title.length > 20 ? item.title.substring(0, 20) + '...' : item.title}</p>
          <p class="text-sm text-gray-500">Quantity: ${item.quantity}</p>
        </div>
      </div>
      <p class="font-semibold">$${(item.price * item.quantity).toFixed(2)}</p>
    </div>
  `).join('');
  
  if (cart.length > 3) {
    dropdownItems.innerHTML += `<p class="text-center text-sm text-gray-500 pt-2">And ${cart.length - 3} more item(s)...</p>`;
  }
}

// 🔹 تهيئة صفحة السلة
function initCartPage() {
  loadCartItems();
  setupEmptyCartButton();
  setupUpdateCartButton();
  setupCouponButton();
  updateCartCount();
  updateCartDropdown();
}

// 🔹 تحميل صفحة السلة (للاستخدام مع loadPage)
async function loadCartPage() {
  initCartPage();
}

