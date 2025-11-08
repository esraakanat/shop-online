// ============================================
// ملف الدوال المشتركة - Utils.js
// يحتوي على الدوال المستخدمة في أكثر من صفحة
// ============================================

// تحميل الكاتيجوريات
async function loadCategories(isHomePage = true) {
  const container = document.getElementById("category-list");
  if (!container) return;
  
  try {
    const res = await fetch("https://dummyjson.com/products/category-list");
    const categories = await res.json();

    container.innerHTML = "";

    // دالة ديناميكية للحصول على أيقونة الفئة
    function getCategoryIcon(category) {
      return `assets/images/icons/${category}.png`;
    }

    if (isHomePage) {
      // الصفحة الرئيسية - استخدام Swiper
      categories.forEach((cat) => {
        const icon = getCategoryIcon(cat);

        const slide = document.createElement("div");
        slide.className =
          "swiper-slide flex flex-col items-center cursor-pointer group";

        const defaultIcon = "https://cdn-icons-png.flaticon.com/512/992/992651.png";
        slide.innerHTML = `
          <div class="bg-[#f5f5f5] rounded-full flex items-center justify-center mb-2 transition-transform group-hover:scale-110 shadow-sm">
            <img src="${icon}" alt="${cat}" class="object-contain opacity-90 group-hover:opacity-100" onerror="this.src='${defaultIcon}'">
          </div>
          <span class="text-gray-700 capitalize text-sm font-medium text-center group-hover:text-blue-600">${cat.replace("-", " ")}</span>
        `;

        slide.addEventListener("click", () => {
          // في الصفحة الرئيسية، انقل لصفحة المنتجات مع فلترة حسب الكاتيجوري
          selectedCategories = [cat]; // تعيين كاتيجوري واحد
          loadPage("products", null, cat);
        });

        container.appendChild(slide);
      });

      // 🌀 تهيئة Swiper للصفحة الرئيسية فقط
      new Swiper(".categorySwiper", {
        slidesPerView: 5,
        spaceBetween: 20,
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
        },
        breakpoints: {
          320: { slidesPerView: 3 },
          640: { slidesPerView: 4 },
          1024: { slidesPerView: 6 },
        },
      });
    } else {
      // صفحة المنتجات - استخدام Sidebar مع checkboxes
      categories.forEach((cat) => {
        const categoryItem = document.createElement("div");
        categoryItem.className = "flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md cursor-pointer";
        
        const isSelected = selectedCategories.includes(cat);
        
        categoryItem.innerHTML = `
          <input type="checkbox" id="cat-${cat}" value="${cat}" 
            class="w-4 h-4 text-primary rounded focus:ring-primary cursor-pointer accent-red-500"
            ${isSelected ? 'checked' : ''}>
          <label for="cat-${cat}" class="flex-1 cursor-pointer text-gray-700 capitalize">
            ${cat.replace(/-/g, " ")}
          </label>
        `;

        const checkbox = categoryItem.querySelector(`#cat-${cat}`);
        checkbox.addEventListener("change", () => {
          if (checkbox.checked) {
            if (!selectedCategories.includes(cat)) {
              selectedCategories.push(cat);
            }
          } else {
            selectedCategories = selectedCategories.filter(c => c !== cat);
          }
          
          // تحديث المنتجات عند تغيير الاختيار
          currentPage = 1;
          loadProducts(null, null, 1); // null = سيستخدم selectedCategories
          setupPaginationButtons();
          
          // تحديث عنوان الصفحة
            updatePageTitle();
        
          // تحديث URL
          const url = buildProductsUrl(1);
          history.pushState({ page: "products", categories: [...selectedCategories], currentPage: 1, sortBy, sortOrder }, "", url);
        });

        container.appendChild(categoryItem);
      });
      
      // إضافة زر Clear All
      const clearBtn = document.getElementById("clear-categories-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          selectedCategories = [];
          currentPage = 1;
          
          // إلغاء تحديد جميع الـ checkboxes
          const checkboxes = container.querySelectorAll('input[type="checkbox"]');
          checkboxes.forEach(cb => cb.checked = false);
          
          // تحديث المنتجات
          loadProducts(null, null, 1);
          setupPaginationButtons();
          
          // تحديث عنوان الصفحة
          const pageTitle = document.getElementById("page-title");
          if (pageTitle) {
            pageTitle.textContent = " All Products";
          }
          
          // تحديث URL
          const url = buildProductsUrl(1);
          history.pushState({ page: "products", categories: [], currentPage: 1, sortBy, sortOrder }, "", url);
        });
      }
    }
  } catch (err) {
    container.innerHTML = `<p class="text-red-500 text-center">Failed to load categories</p>`;
  }
}

//  دالة لقص العنوان إلى أول كلمتين فقط
function truncateTitle(title, maxWords = 2) {
  if (!title) return '';
  const words = title.trim().split(/\s+/);
  if (words.length <= maxWords) {
    return title;
  }
  return words.slice(0, maxWords).join(' ');
}

// إنشاء بطاقة منتج
function createProductCard(product, container) {
  // حساب السعر المخفض إذا كان هناك خصم
  const discountPercentage = product.discountPercentage || 0;
  const originalPrice = discountPercentage > 0 
    ? (product.price / (1 - discountPercentage / 100)).toFixed(2) 
    : null;
  
  // تحديد لون السعر (أزرق إذا كان هناك خصم، رمادي إذا لم يكن)
  const priceColorClass = discountPercentage > 0 ? "text-primary" : "text-gray-900";
  
  // div خارجي للـ wrapper
  const wrapper = document.createElement("div");
  wrapper.className = "w-full sm:w-1/2 lg:w-1/4 px-4 mb-8";
  
  // div داخلي للبطاقة
  const card = document.createElement("div");
  card.className = "bg-white p-3 rounded-lg shadow-lg";
  
  // قص العنوان إلى أول كلمتين فقط
  const truncatedTitle = truncateTitle(product.title, 2);
  
  card.innerHTML = `
    <img src="${product.thumbnail}" class="w-full object-cover mb-4 rounded-lg" loading="lazy" alt="${product.title}" />
    <a href="javascript:void(0);" class="text-lg font-semibold mb-2 block" title="${product.title}">${truncatedTitle}</a>
    <p class="my-2">${product.category || 'Uncategorized'}</p>
    <div class="flex items-center mb-4">
      <span class="text-lg font-bold ${priceColorClass}">$${product.price}</span>
      ${originalPrice ? `<span class="text-sm line-through ml-2">$${originalPrice}</span>` : ''}
    </div>
    <button class="add-to-cart-btn bg-primary border border-transparent hover:bg-transparent hover:border-primary text-white hover:text-primary font-semibold py-2 px-4 rounded-full w-full" data-product-id="${product.id}">Add to Cart</button>
  `;
  
  // إضافة event listener للعنوان للانتقال لصفحة التفاصيل
  const titleLink = card.querySelector('a');
  titleLink.addEventListener("click", (e) => {
    e.preventDefault();
    loadPage("products/details", product.id);
  });
  
  // إضافة event listener للصورة للانتقال لصفحة التفاصيل
  const img = card.querySelector('img');
  img.style.cursor = 'pointer';
  img.addEventListener("click", () => {
    loadPage("products/details", product.id);
  });
  
  // إضافة event listener لزر إضافة إلى السلة
  const addToCartBtn = card.querySelector('.add-to-cart-btn');
  
  // تحديد الحالة الأولية للزر
  const isInCart = isProductInCart(product.id);
  if (isInCart) {
    addToCartBtn.textContent = 'Remove';
    addToCartBtn.classList.remove('bg-primary', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
    addToCartBtn.classList.add('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
  }
  
  addToCartBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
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
      addToCart(product, 1);
      addToCartBtn.textContent = 'Remove';
      addToCartBtn.classList.remove('bg-primary', 'hover:bg-transparent', 'hover:border-primary', 'text-white', 'hover:text-primary');
      addToCartBtn.classList.add('bg-red-500', 'hover:bg-red-600', 'text-white', 'hover:text-white', 'border-red-500');
    }
  });
  
  wrapper.appendChild(card);
  container.appendChild(wrapper);
}

