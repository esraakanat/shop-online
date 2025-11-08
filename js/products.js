// ============================================
// ملف صفحة المنتجات - Products.js
// يحتوي على جميع دوال صفحة المنتجات
// ============================================

//  تحميل صفحة المنتجات
async function loadProductsPage(category = null) {
  // قراءة رقم الصفحة والكاتيجوريات و sorting من URL
  const params = new URLSearchParams(window.location.search);
  const pageNum = parseInt(params.get("pageNum")) || 1;
  const urlCategory = params.get("category");
  const urlCategories = params.get("categories");
  const urlSortBy = params.get("sortBy") || "";
  const urlSortOrder = params.get("order") || "";
  currentPage = pageNum;
  sortBy = urlSortBy;
  sortOrder = urlSortOrder;
  
  // استخدام الكاتيجوريات من URL أو الكاتيجوري الواحد
  if (urlCategories) {
    selectedCategories = urlCategories.split(",");
  } else if (urlCategory) {
    selectedCategories = [urlCategory];
  } else if (category) {
    selectedCategories = [category];
  } else {
    selectedCategories = [];
  }
  
  await loadCategories(false); // false = في صفحة المنتجات (sidebar)
  setupSortControls(); // إعداد عناصر التحكم في الترتيب
  await loadProducts(null, null, currentPage); // null = سيستخدم selectedCategories
  
  // تحديث عنوان الصفحة حسب الكاتيجوري
  updatePageTitle();
  
  // إضافة حدث لزر الرجوع للصفحة الرئيسية
  const homeBtn = document.getElementById("home-btn");
  if (homeBtn) {
    homeBtn.addEventListener("click", () => {
      loadPage("home");
    });
  }
  
  // إضافة event listeners لأزرار pagination
  setupPaginationButtons();
  
  // بناء URL مع جميع المعاملات
  const url = buildProductsUrl();
  history.pushState({ page: "products", categories: [...selectedCategories], currentPage, sortBy, sortOrder }, "", url);
  
  // التمرير لأعلى الصفحة بعد تحميل المحتوى
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 100);
}

//  تحميل المنتجات (مع دعم الفلترة حسب الكاتيجوري و Pagination)
async function loadProducts(category = null, limit = null, page = 1) {
  const container = document.getElementById("product-list");
  if (!container) return;
  
  container.innerHTML = `<p class="text-center text-gray-500">Loading...</p>`;

  try {
    // إذا كان limit محدد (للصفحة الرئيسية)، استخدمه
    if (limit) {
      const url = category
        ? `https://dummyjson.com/products/category/${category}`
        : `https://dummyjson.com/products`;
      const res = await fetch(url);
      const data = await res.json();
      
      container.innerHTML = "";
      const productsToShow = data.products.slice(0, limit);
      
      productsToShow.forEach((product) => {
        createProductCard(product, container);
      });
      
      // تحديث حالة أزرار السلة
      updateCartButtons();
      return;
    }
    
    // للصفحة المنتجات مع pagination
    // استخدام selectedCategories إذا كانت موجودة، وإلا استخدم category
    const categoriesToFilter = (selectedCategories.length > 0) ? selectedCategories : (category ? [category] : null);
    
    let allProducts = [];
    
    if (categoriesToFilter && categoriesToFilter.length > 0) {
      // جلب المنتجات من كل كاتيجوري مختار
      for (const cat of categoriesToFilter) {
        const res = await fetch(`https://dummyjson.com/products/category/${cat}`);
        const data = await res.json();
        allProducts.push(...data.products);
      }
    } else {
      
      const res = await fetch(`https://dummyjson.com/products?limit=200`);
      const data = await res.json();
      allProducts = data.products;
    }
    
    // تطبيق Sorting إذا كان محدد
    if (sortBy && sortOrder) {
      allProducts.sort((a, b) => {
        let aVal = a[sortBy];
        let bVal = b[sortBy];
        
        // معالجة القيم null أو undefined
        if (aVal == null) aVal = '';
        if (bVal == null) bVal = '';
        
        // معالجة القيم النصية والرقمية
        const isNumeric = (sortBy === 'price');
        
        if (isNumeric) {
          aVal = parseFloat(aVal) || 0;
          bVal = parseFloat(bVal) || 0;
        } else if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        } else {
          return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
        }
      });
    }
    
    container.innerHTML = "";
    
    // حساب Pagination
    const totalProducts = allProducts.length;
    totalPages = Math.ceil(totalProducts / productsPerPage);
    
    // تطبيق Pagination
    const skip = (page - 1) * productsPerPage;
    const productsToShow = allProducts.slice(skip, skip + productsPerPage);
    
    productsToShow.forEach((product) => {
      createProductCard(product, container);
    });
    
    // تحديث معلومات Pagination
    updatePaginationInfo();
    updatePaginationButtons();
    
    // تحديث حالة أزرار السلة
    updateCartButtons();
  } catch (err) {
    container.innerHTML = `<p class="text-red-500 text-center">Failed to load products</p>`;
  }
}

//  إعداد عناصر التحكم في الترتيب
function setupSortControls() {
  const sortBySelect = document.getElementById("sort-by-select");
  const ascBtn = document.getElementById("sort-asc-btn");
  const descBtn = document.getElementById("sort-desc-btn");
  
  // إزالة event listeners القديمة لتجنب التراكم
  if (sortBySelect) {
    const newSelect = sortBySelect.cloneNode(true);
    sortBySelect.parentNode.replaceChild(newSelect, sortBySelect);
    
    // تحديث القيمة الحالية
    if (sortBy) {
      newSelect.value = sortBy;
    }
    
    // إضافة event listener جديد
    newSelect.addEventListener("change", (e) => {
      sortBy = e.target.value;
      if (!sortBy) {
        sortOrder = "";
        updateSortButtons();
      } else if (!sortOrder) {
        // إذا لم يكن هناك ترتيب محدد، استخدم ascending كافتراضي
        sortOrder = "asc";
        updateSortButtons();
      }
      applySorting();
    });
  }
  
  // تحديث حالة الأزرار
  updateSortButtons();
  
  // إعداد event listeners للأزرار
  if (ascBtn) {
    const newAscBtn = ascBtn.cloneNode(true);
    ascBtn.parentNode.replaceChild(newAscBtn, ascBtn);
    
    newAscBtn.addEventListener("click", () => {
      if (sortBy) {
        sortOrder = "asc";
        updateSortButtons();
        applySorting();
      } else {
        console.log("Please select a field to sort by first");
       
      }
    });
  }
  
  if (descBtn) {
    const newDescBtn = descBtn.cloneNode(true);
    descBtn.parentNode.replaceChild(newDescBtn, descBtn);
    
    newDescBtn.addEventListener("click", () => {
      if (sortBy) {
        sortOrder = "desc";
        updateSortButtons();
        applySorting();
      } else {
        console.log("Please select a field to sort by first");
      }
    });
  }
}

//  تحديث حالة أزرار الترتيب
function updateSortButtons() {
  const ascBtn = document.getElementById("sort-asc-btn");
  const descBtn = document.getElementById("sort-desc-btn");
  
  if (ascBtn && descBtn) {
    // إزالة جميع الألوان أولاً
    ascBtn.classList.remove("bg-primary", "text-white");
    ascBtn.classList.add("border-gray-300", "hover:bg-gray-100");
    descBtn.classList.remove("bg-primary", "text-white");
    descBtn.classList.add("border-gray-300", "hover:bg-gray-100");
    
    // تطبيق الألوان حسب الحالة
    if (sortOrder === 'asc') {
      ascBtn.classList.add("bg-primary", "text-white");
      ascBtn.classList.remove("border-gray-300", "hover:bg-gray-100");
    } else if (sortOrder === 'desc') {
      descBtn.classList.add("bg-primary", "text-white");
      descBtn.classList.remove("border-gray-300", "hover:bg-gray-100");
    }
  }
}

//  تطبيق الترتيب وإعادة تحميل المنتجات
function applySorting() {
  currentPage = 1;
  loadProducts(null, null, 1);
  setupPaginationButtons();
  updateSortButtons(); // تحديث حالة الأزرار بعد التحميل
  
  // تحديث URL
  const url = buildProductsUrl(1);
  history.pushState({ page: "products", categories: [...selectedCategories], currentPage: 1, sortBy, sortOrder }, "", url);
}

//  بناء URL لصفحة المنتجات
function buildProductsUrl(pageNum = currentPage) {
  let urlParams = [`page=products`];
  if (selectedCategories.length > 0) {
    urlParams.push(`categories=${selectedCategories.join(",")}`);
  }
  if (sortBy) {
    urlParams.push(`sortBy=${sortBy}`);
  }
  if (sortOrder) {
    urlParams.push(`order=${sortOrder}`);
  }
  urlParams.push(`pageNum=${pageNum}`);
  return `?${urlParams.join("&")}`;
}

//  إعداد أزرار Pagination
function setupPaginationButtons() {
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  
  // إزالة event listeners القديمة لتجنب التراكم
  if (prevBtn) {
    const newPrevBtn = prevBtn.cloneNode(true);
    prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
    
    newPrevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage--;
        loadProducts(null, null, currentPage);
        setupSortControls(); // تحديث حالة الأزرار
        const url = buildProductsUrl();
        history.pushState({ page: "products", categories: [...selectedCategories], currentPage, sortBy, sortOrder }, "", url);
      }
    });
  }
  
  if (nextBtn) {
    const newNextBtn = nextBtn.cloneNode(true);
    nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
    
    newNextBtn.addEventListener("click", () => {
      if (currentPage < totalPages) {
        currentPage++;
        loadProducts(null, null, currentPage);
        setupSortControls(); // تحديث حالة الأزرار
        const url = buildProductsUrl();
        history.pushState({ page: "products", categories: [...selectedCategories], currentPage, sortBy, sortOrder }, "", url);
      }
    });
  }
}

//  تحديث معلومات Pagination
function updatePaginationInfo() {
  const pageInfo = document.getElementById("page-info");
  if (pageInfo) {
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  }
}

//  تحديث حالة أزرار Pagination
function updatePaginationButtons() {
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  
  if (prevBtn) {
    prevBtn.disabled = currentPage === 1;
  }
  
  if (nextBtn) {
    nextBtn.disabled = currentPage >= totalPages;
  }
}

//  تحديث عنوان الصفحة حسب الكاتيجوريات المحددة
function updatePageTitle() {
  const pageTitle = document.getElementById("page-title");
  if (pageTitle) {
    if (selectedCategories.length === 0) {
      pageTitle.textContent = "All Products";
    } else if (selectedCategories.length === 1) {
      pageTitle.textContent = `${selectedCategories[0].replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())} Products`;
    } else {
      pageTitle.textContent = `${selectedCategories.length} Categories Selected`;
    }
  }
}

