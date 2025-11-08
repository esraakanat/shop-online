// ============================================
// ملف إدارة السلة - Cart.js
// يحتوي على جميع دوال إدارة سلة التسوق
// ============================================

// 🔹 الحصول على السلة من localStorage
function getCart() {
  const cart = localStorage.getItem('cart');
  return cart ? JSON.parse(cart) : [];
}

// 🔹 حفظ السلة في localStorage
function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  updateCartButtons(); // تحديث حالة الأزرار
}

// 🔹 التحقق من وجود منتج في السلة
function isProductInCart(productId) {
  const cart = getCart();
  return cart.some(item => item.id === productId);
}

//  إضافة منتج إلى السلة
function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    // إذا كان المنتج موجوداً، قم بزيادة الكمية
    existingItem.quantity += quantity;
  } else {
    // إذا لم يكن موجوداً، أضف منتج جديد
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail || product.images?.[0] || '',
      quantity: quantity
    });
  }
  
  saveCart(cart);
  showCartNotification('Product added to cart successfully!');
  updateCartButtons(); // تحديث حالة الأزرار
  return cart;
}

//  إزالة منتج من السلة
function removeFromCart(productId) {
  const cart = getCart();
  const updatedCart = cart.filter(item => item.id !== productId);
  saveCart(updatedCart);
  updateCartButtons(); // تحديث حالة الأزرار
  return updatedCart;
}

// تحديث كمية منتج في السلة
function updateCartQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(item => item.id === productId);
  
  if (item) {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    item.quantity = quantity;
    saveCart(cart);
  }
  
  return cart;
}

// تفريغ السلة
function clearCart() {
  localStorage.removeItem('cart');
  updateCartCount();
}

// حساب إجمالي السلة
function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

//  حساب عدد المنتجات في السلة
function getCartItemsCount() {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
}

//  تحديث حالة أزرار Add to Cart / Remove
function updateCartButtons() {
  // تحديث الأزرار في بطاقات المنتجات
  document.querySelectorAll('.add-to-cart-btn[data-product-id]').forEach(btn => {
    const productId = parseInt(btn.getAttribute('data-product-id'));
    const isInCart = isProductInCart(productId);
    
    if (isInCart) {
      btn.textContent = 'Remove';
      btn.classList.remove('bg-primary', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
      btn.classList.add('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
    } else {
      btn.textContent = 'Add to Cart';
      btn.classList.remove('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
      btn.classList.add('bg-primary', 'border-transparent', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
    }
  });
  
  // تحديث زر Add to Cart في صفحة تفاصيل المنتج
  const detailAddToCartBtn = document.getElementById('add-to-cart-btn');
  if (detailAddToCartBtn) {
    const productIdAttr = detailAddToCartBtn.getAttribute('data-product-id');
    if (productIdAttr) {
      const productId = parseInt(productIdAttr);
      const isInCart = isProductInCart(productId);
      
      if (isInCart) {
        detailAddToCartBtn.textContent = 'Remove';
        detailAddToCartBtn.classList.remove('bg-primary', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
        detailAddToCartBtn.classList.add('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
      } else {
        detailAddToCartBtn.textContent = 'Add to Cart';
        detailAddToCartBtn.classList.remove('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
        detailAddToCartBtn.classList.add('bg-primary', 'border-transparent', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
      }
    }
  }
}

//  تحديث عداد السلة في النافبار
function updateCartCount() {
  const count = getCartItemsCount();
  const cartCountElements = document.querySelectorAll('.cart-count, #cart-count');
  cartCountElements.forEach(el => {
    if (el.tagName === 'SPAN') {
      el.textContent = count;
      // إخفاء العداد إذا كان 0
      if (count === 0) {
        el.style.display = 'none';
      } else {
        el.style.display = 'flex';
      }
    } else {
      el.innerHTML = count > 0 ? `<span>${count}</span>` : '';
    }
  });
  
  // تحديث dropdown السلة
  updateCartDropdown();
}

//تحديث dropdown السلة في النافبار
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

// 🔹 عرض إشعار عند إضافة منتج
function showCartNotification(message) {
  // إنشاء عنصر الإشعار
  const notification = document.createElement('div');
  notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300';
  notification.textContent = message;
  notification.style.transform = 'translateX(400px)';
  
  document.body.appendChild(notification);
  
  // إظهار الإشعار
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // إخفاء الإشعار بعد 3 ثوان
  setTimeout(() => {
    notification.style.transform = 'translateX(400px)';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// 🔹 تحديث عداد السلة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  updateCartButtons();
});

