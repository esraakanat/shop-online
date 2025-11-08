// ============================================
// ملف صفحة تفاصيل المنتج - ProductDetails.js
// يحتوي على جميع دوال صفحة تفاصيل المنتج
// ============================================

// 🔹 تحميل تفاصيل المنتج
async function loadProductDetails(id = null) {
  const container = document.getElementById("product-detail");

  if (!id) {
    const params = new URLSearchParams(window.location.search);
    id = params.get("id");
  }

  if (!id) {
    container.innerHTML = `<p class="text-gray-500 text-center">No product selected</p>`;
    return;
  }

  container.innerHTML = `<p class="text-center text-gray-500">Loading details...</p>`;

  try {
    const res = await fetch(`https://dummyjson.com/products/${id}`);
    const product = await res.json();

    // حساب السعر المخفض إذا كان هناك خصم
    const discountPercentage = product.discountPercentage || 0;
    const originalPrice = discountPercentage > 0 
      ? (product.price / (1 - discountPercentage / 100)).toFixed(2) 
      : null;

    // إنشاء النجوم للتصنيف
    const stars = '★'.repeat(Math.floor(product.rating || 0)) + '☆'.repeat(5 - Math.floor(product.rating || 0));

    // استخدام صور المنتج من API (images array) أو استخدام thumbnail
    const productImages = product.images && product.images.length > 0 
      ? product.images 
      : [product.thumbnail, product.thumbnail, product.thumbnail, product.thumbnail, product.thumbnail];
    
    // تحديد الصورة الرئيسية
    const mainImage = product.thumbnail || productImages[0];

    // بناء HTML للصور المصغرة
    const thumbnailImages = productImages.slice(0, 5).map((img, index) => `
      <div>
        <img onclick="changeImage(this)"
          data-full="${img}"
          src="${img}"
          class="object-cover object-center h-20 w-full rounded-lg cursor-pointer border-2 border-transparent hover:border-primary transition"
          alt="Gallery Image ${index + 1}" />
      </div>
    `).join('');

    container.innerHTML = `
      <!-- Image Section -->
      <div class="w-full lg:w-1/2">
        <div class="grid gap-4">
          <!-- Big Image -->
          <div id="main-image-container">
            <img id="main-image"
              class="h-auto w-full max-w-full rounded-lg object-cover object-center md:h-[480px]"
              src="${mainImage}"
              alt="Main Product Image" />
          </div>
          <!-- Small Images -->
          <div class="grid grid-cols-5 gap-4">
            ${thumbnailImages}
          </div>
        </div>
      </div>

      <!-- Product Details Section -->
      <div class="w-full lg:w-1/2 flex flex-col justify-between">
        <div class="pb-8 border-b border-gray-line">
          <h1 class="text-3xl font-bold mb-4">${product.title}</h1>
          <div class="flex items-center mb-8">
            <span>${stars}</span>
            <span class="ml-2">(${product.rating || 0} Reviews)</span>
            <a href="#" class="ml-4 text-primary font-semibold">Write a review</a>
          </div>
          <div class="mb-4 pb-4 border-b border-gray-line">
            <p class="mb-2">Brand:<strong><a href="#" class="hover:text-primary"> ${product.brand || 'Unknown'}</a></strong></p>
            <p class="mb-2">Product code:<strong> ${product.id}</strong></p>
            <p class="mb-2">Availability:<strong> ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</strong></p>
          </div>
          <div class="text-2xl font-semibold mb-8">
            $${product.price}
            ${originalPrice ? `<span class="text-sm line-through text-gray-500 ml-2">$${originalPrice}</span>` : ''}
          </div>
          <div class="flex items-center mb-8">
            <button id="decrease"
              class="bg-primary hover:bg-transparent border border-transparent hover:border-primary text-white hover:text-primary font-semibold w-10 h-10 rounded-full flex items-center justify-center focus:outline-none"
              disabled>-</button>
            <input id="quantity" type="number" value="1"
              class="w-16 py-2 text-center focus:outline-none border-none rounded" readonly>
            <button id="increase"
              class="bg-primary hover:bg-transparent border border-transparent hover:border-primary text-white hover:text-primary font-semibold w-10 h-10 rounded-full flex items-center justify-center focus:outline-none">+</button>
          </div>
          <button id="add-to-cart-btn"
            class="bg-primary border border-transparent hover:bg-transparent hover:border-primary text-white hover:text-primary font-semibold py-2 px-4 rounded-full"
            data-product-id="${product.id}">Add to Cart</button>
        </div>

        <!-- Social sharing -->
        <div class="flex space-x-4 my-6">
          <a href="#" class="w-4 h-4 flex items-center justify-center">
            <img src="assets/images/social_icons/facebook.svg" alt="Facebook"
              class="w-4 h-4 transition-transform transform hover:scale-110">
          </a>
          <a href="#" class="w-4 h-4 flex items-center justify-center">
            <img src="assets/images/social_icons/instagram.svg" alt="Instagram"
              class="w-4 h-4 transition-transform transform hover:scale-110">
          </a>
          <a href="#" class="w-4 h-4 flex items-center justify-center">
            <img src="assets/images/social_icons/pinterest.svg" alt="Pinterest"
              class="w-4 h-4 transition-transform transform hover:scale-110">
          </a>
          <a href="#" class="w-4 h-4 flex items-center justify-center">
            <img src="assets/images/social_icons/twitter.svg" alt="Twitter"
              class="w-4 h-4 transition-transform transform hover:scale-110">
          </a>
          <a href="#" class="w-4 h-4 flex items-center justify-center">
            <img src="assets/images/social_icons/viber.svg" alt="Viber"
              class="w-4 h-4 transition-transform transform hover:scale-110">
          </a>
        </div>

        <!-- Additional Information -->
        <div>
          <h3 class="text-lg font-semibold mb-2">Product Description</h3>
          <p>${product.description || 'No description available.'}</p>
        </div>
      </div>
    `;

    // تحديث Breadcrumbs
    const breadcrumbCategory = document.getElementById("breadcrumb-category");
    const breadcrumbProductName = document.getElementById("breadcrumb-product-name");
    
    // حفظ اسم الكاتيجوري الأصلي (slug) للاستخدام في الانتقال
    const categorySlug = product.category || null;
    
    if (breadcrumbCategory) {
      const categoryDisplayName = product.category 
        ? product.category.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()) 
        : "Category";
      breadcrumbCategory.textContent = categoryDisplayName;
    }
    
    if (breadcrumbProductName) {
      breadcrumbProductName.textContent = product.title;
    }

    // إضافة event listeners للروابط في Breadcrumbs
    const breadcrumbHome = document.querySelector(".breadcrumb-home");
    const breadcrumbShop = document.querySelector(".breadcrumb-shop");
    
    if (breadcrumbHome) {
      breadcrumbHome.addEventListener("click", () => loadPage("home"));
    }
    
    if (breadcrumbShop) {
      breadcrumbShop.addEventListener("click", () => loadPage("products"));
    }
    
    // إضافة event listener للكاتيجوري للانتقال لصفحة المنتجات مع فلترة
    if (breadcrumbCategory && categorySlug) {
      breadcrumbCategory.addEventListener("click", () => {
        loadPage("products", null, categorySlug);
      });
    }

    // إعداد أزرار زيادة/تقليل الكمية
    setupQuantityControls();

    // إعداد الصور المصغرة
    setupImageThumbnails();
    
    // إعداد زر إضافة إلى السلة
    setupAddToCartButton(product);
    
    // تحديث حالة أزرار السلة
    updateCartButtons();
    
  } catch (error) {
    container.innerHTML = `<p class="text-red-500">Error loading product: ${error.message}</p>`;
  }
}

// 🔹 دالة تغيير الصورة الرئيسية (متاحة globally)
window.changeImage = function(element) {
  const mainImage = document.getElementById("main-image");
  const fullImageSrc = element.getAttribute("data-full");
  
  if (mainImage && fullImageSrc) {
    mainImage.src = fullImageSrc;
    
    // إزالة border من جميع الصور المصغرة
    const thumbnails = document.querySelectorAll("#product-detail img[onclick]");
    thumbnails.forEach(thumb => {
      thumb.classList.remove("border-primary");
      thumb.classList.add("border-transparent");
    });
    
    // إضافة border للصورة المحددة
    element.classList.remove("border-transparent");
    element.classList.add("border-primary");
  }
};

// 🔹 إعداد أزرار الكمية
function setupQuantityControls() {
  const decreaseBtn = document.getElementById("decrease");
  const increaseBtn = document.getElementById("increase");
  const quantityInput = document.getElementById("quantity");

  if (decreaseBtn && increaseBtn && quantityInput) {
    decreaseBtn.addEventListener("click", () => {
      let currentValue = parseInt(quantityInput.value) || 1;
      if (currentValue > 1) {
        quantityInput.value = currentValue - 1;
        decreaseBtn.disabled = quantityInput.value <= 1;
      }
    });

    increaseBtn.addEventListener("click", () => {
      let currentValue = parseInt(quantityInput.value) || 1;
      quantityInput.value = currentValue + 1;
      decreaseBtn.disabled = false;
    });
  }
}

// 🔹 إعداد الصور المصغرة
function setupImageThumbnails() {
  const thumbnails = document.querySelectorAll("#product-detail img[onclick]");
  if (thumbnails.length > 0) {
    // إضافة border للصورة الأولى
    thumbnails[0].classList.remove("border-transparent");
    thumbnails[0].classList.add("border-primary");
  }
}

// 🔹 إعداد زر إضافة إلى السلة
function setupAddToCartButton(product) {
  const addToCartBtn = document.getElementById("add-to-cart-btn");
  const quantityInput = document.getElementById("quantity");
  
  if (addToCartBtn && quantityInput) {
    // تحديد الحالة الأولية للزر
    const isInCart = isProductInCart(product.id);
    if (isInCart) {
      addToCartBtn.textContent = 'Remove';
      addToCartBtn.classList.remove('bg-primary', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
      addToCartBtn.classList.add('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
    }
    
    addToCartBtn.addEventListener("click", () => {
      const isCurrentlyInCart = isProductInCart(product.id);
      
      if (isCurrentlyInCart) {
        // إذا كان المنتج في السلة، قم بإزالته
        removeFromCart(product.id);
        addToCartBtn.textContent = 'Add to Cart';
        addToCartBtn.classList.remove('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
        addToCartBtn.classList.add('bg-primary', 'border-transparent', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
        showCartNotification('Product removed from cart');
      } else {
        // إذا لم يكن المنتج في السلة، قم بإضافته
        const quantity = parseInt(quantityInput.value) || 1;
        addToCart(product, quantity);
        addToCartBtn.textContent = 'Remove';
        addToCartBtn.classList.remove('bg-primary', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
        addToCartBtn.classList.add('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
      }
    });
  }
}

