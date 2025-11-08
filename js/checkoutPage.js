// ملف صفحة الدفع - CheckoutPage.js
// يحتوي على جميع دوال صفحة الدفع

// دالة تحميل صفحة الدفع
function loadCheckoutPage() {
  // انتظار قصير للتأكد من أن DOM جاهز
  setTimeout(function() {
    var cart = getCart();
    
    // التحقق من أن السلة ليست فارغة
    if (cart.length === 0) {
      alert('Your cart is empty. Please add items to your cart before checkout.');
      loadPage('cart');
      return;
    }
    
    // تحميل عناصر الطلب
    loadCheckoutItems();
    
    // تحديث الملخص
    updateCheckoutSummary();
    
    // إعداد زر الدفع
    setupPaymentButton();
    
    // إعداد checkbox للعنوان المختلف
    setupDifferentAddressCheckbox();
  }, 100);
}

// دالة تحميل عناصر الطلب
function loadCheckoutItems() {
  var cart = getCart();
  var checkoutItemsContainer = document.getElementById('checkout-items');
  
  // التحقق من وجود العنصر
  if (!checkoutItemsContainer) {
    console.error('checkout-items container not found');
    return;
  }
  
  // إذا كانت السلة فارغة
  if (cart.length === 0) {
    checkoutItemsContainer.innerHTML = '<p class="text-gray-500 text-center py-4">No items in cart</p>';
    return;
  }
  
  // تنظيف المحتوى أولاً
  checkoutItemsContainer.innerHTML = '';
  
  // إضافة العناصر واحدة تلو الأخرى
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    var itemDiv = document.createElement('div');
    itemDiv.className = 'flex items-center justify-between mb-4 pb-4 border-b border-gray-line';
    
    // حساب السعر الإجمالي للمنتج
    var totalPrice = item.price * item.quantity;
    var totalPriceString = totalPrice.toFixed(2);
    
    // بناء HTML للعنصر
    var itemHTML = '';
    itemHTML += '<div class="flex items-center flex-1">';
    itemHTML += '<img src="' + item.thumbnail + '" alt="' + item.title + '" class="h-16 w-16 object-cover rounded mr-3">';
    itemHTML += '<div class="flex-1">';
    itemHTML += '<p class="font-semibold text-sm">' + item.title + '</p>';
    itemHTML += '<p class="text-sm text-gray-500">Quantity: ' + item.quantity + '</p>';
    itemHTML += '</div>';
    itemHTML += '</div>';
    itemHTML += '<p class="font-semibold">$' + totalPriceString + '</p>';
    
    itemDiv.innerHTML = itemHTML;
    checkoutItemsContainer.appendChild(itemDiv);
  }
}

// دالة تحديث ملخص الطلب
function updateCheckoutSummary() {
  var cart = getCart();
  var subtotal = getCartTotal();
  var taxes = subtotal * 0.1; // 10% ضريبة
  var shipping = 5; // الشحن الافتراضي
  
  // شحن مجاني للطلبات فوق $100
  if (subtotal > 100) {
    shipping = 0;
  }
  
  var total = subtotal + taxes + shipping;
  
  // الحصول على عناصر HTML
  var subtotalEl = document.getElementById('checkout-subtotal');
  var taxesEl = document.getElementById('checkout-taxes');
  var shippingEl = document.getElementById('checkout-shipping');
  var totalEl = document.getElementById('checkout-total');
  
  // تحديث القيم
  if (subtotalEl) {
    subtotalEl.textContent = '$' + subtotal.toFixed(2);
  }
  
  if (taxesEl) {
    taxesEl.textContent = '$' + taxes.toFixed(2);
  }
  
  if (shippingEl) {
    if (shipping === 0) {
      shippingEl.textContent = 'Free';
    } else {
      shippingEl.textContent = '$' + shipping.toFixed(2);
    }
  }
  
  if (totalEl) {
    totalEl.textContent = '$' + total.toFixed(2);
  }
}

// دالة إعداد زر الدفع
function setupPaymentButton() {
  var proceedBtn = document.getElementById('proceed-payment-btn');
  var checkoutForm = document.getElementById('checkout-form');
  
  if (proceedBtn && checkoutForm) {
    proceedBtn.addEventListener('click', function(e) {
      e.preventDefault();
      
      // التحقق من صحة النموذج
      if (checkoutForm.checkValidity()) {
        // جمع بيانات النموذج
        var nameValue = document.getElementById('billing-name').value;
        var emailValue = document.getElementById('billing-email').value;
        var addressValue = document.getElementById('billing-address').value;
        var cityValue = document.getElementById('billing-city').value;
        var stateValue = document.getElementById('billing-state').value;
        var zipValue = document.getElementById('billing-zip').value;
        var phoneValue = document.getElementById('billing-phone').value;
        var differentAddressChecked = document.getElementById('different-address').checked;
        
        var formData = {
          name: nameValue,
          email: emailValue,
          address: addressValue,
          city: cityValue,
          state: stateValue,
          zip: zipValue,
          phone: phoneValue,
          differentAddress: differentAddressChecked
        };
        
        // حساب القيم
        var cartItems = getCart();
        var orderSubtotal = getCartTotal();
        var orderTaxes = orderSubtotal * 0.1;
        var orderShipping = 5;
        
        if (orderSubtotal > 100) {
          orderShipping = 0;
        }
        
        var orderTotal = orderSubtotal + orderTaxes + orderShipping;
        var currentDate = new Date();
        var orderId = 'ORD-' + currentDate.getTime();
        
        // حفظ بيانات الطلب
        var orderData = {
          orderId: orderId,
          items: cartItems,
          billing: formData,
          subtotal: orderSubtotal,
          taxes: orderTaxes,
          shipping: orderShipping,
          total: orderTotal,
          date: currentDate.toISOString()
        };
        
        // حفظ في localStorage
        localStorage.setItem('lastOrder', JSON.stringify(orderData));
        
        // إظهار رسالة نجاح
        alert('Order placed successfully! Order ID: ' + orderData.orderId);
        
        // تفريغ السلة
        clearCart();
        
        // إعادة توجيه للصفحة الرئيسية
        loadPage('home');
      } else {
        // إذا كان النموذج غير صحيح، إظهار رسالة
        checkoutForm.reportValidity();
      }
    });
  }
}

// دالة إعداد checkbox للعنوان المختلف
function setupDifferentAddressCheckbox() {
  var differentAddressCheckbox = document.getElementById('different-address');
  
  if (differentAddressCheckbox) {
    differentAddressCheckbox.addEventListener('change', function(e) {
      // يمكن إضافة حقول إضافية للعنوان البديل هنا
      if (e.target.checked) {
        console.log('Different address selected');
      }
    });
  }
}
