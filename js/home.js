// ============================================
// ملف الصفحة الرئيسية - Home.js
// يحتوي على جميع دوال الصفحة الرئيسية
// ============================================

// تحميل الصفحة الرئيسية
async function loadHomePage() {
  // تحميل الكاتيجوري
  await loadCategories(true); // true = في الصفحة الرئيسية
  
  // تحميل 4 منتجات فقط
  await loadProducts(null, 4);
  
  // تحميل 4 منتجات عشوائية لقسم Latest products
  await loadLatestProducts();
  
  // إضافة أحداث لجميع أزرار "Shop now"
  const shopNowButtons = document.querySelectorAll(".shop-now-btn");
  shopNowButtons.forEach(button => {
    button.addEventListener("click", () => {
      loadPage("products");
    });
  });
  
  // تهيئة Swiper للسلايدر الرئيسي (Hero Slider) بعد تحميل المحتوى
  setTimeout(() => {
    const mainSlider = document.querySelector(".main-slider");
    if (mainSlider) {
      // البحث عن أزرار التنقل داخل section
      const sliderSection = document.getElementById("product-slider");
      const nextButton = sliderSection ? sliderSection.querySelector(".swiper-button-next") : null;
      const prevButton = sliderSection ? sliderSection.querySelector(".swiper-button-prev") : null;
      
      // تدمير أي instance سابقة من Swiper إذا كانت موجودة
      if (mainSlider.swiper) {
        mainSlider.swiper.destroy(true, true);
      }
      
      new Swiper(".main-slider", {
        slidesPerView: 1,
        spaceBetween: 0,
        loop: true,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false,
        },
        navigation: nextButton && prevButton ? {
          nextEl: nextButton,
          prevEl: prevButton,
        } : false,
        effect: 'fade',
        fadeEffect: {
          crossFade: true
        },
      });
    }
  }, 100);
}

//  تحميل 4 منتجات عشوائية لقسم Latest products
async function loadLatestProducts() {
  const container = document.getElementById("latest-products-list");
  if (!container) return;
  
  try {
    // جلب جميع المنتجات
    const res = await fetch("https://dummyjson.com/products");
    const data = await res.json();
    // اختيار 4 منتجات عشوائية
    const allProducts = data.products;
    const shuffled = allProducts.sort(() => 0.5 - Math.random());
    const randomProducts = shuffled.slice(0, 4);
    
    // مسح المحتوى القديم
    container.innerHTML = "";
    
    // إضافة المنتجات العشوائية
    randomProducts.forEach((product) => {
      createProductCard(product, container);
    });
    
    // تحديث حالة أزرار السلة
    updateCartButtons();
  } catch (err) {
    container.innerHTML = `<p class="text-red-500 text-center">Failed to load latest products</p>`;
  }
}

