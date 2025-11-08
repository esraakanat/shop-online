// ============================================
// ملف التطبيق الرئيسي - App.js
// يحتوي على المتغيرات المشتركة ودالة loadPage
// ============================================

const app = document.getElementById("app");

// متغيرات Pagination
let currentPage = 1;
let totalPages = 1;
let selectedCategories = []; // كاتيجوريات مختارة (متعددة)
let sortBy = ""; // حقل الترتيب
let sortOrder = ""; // ترتيب (asc/desc)
const productsPerPage = 8;

// دالة تحميل الصفحات
async function loadPage(page, id = null, category = null) {
  // دعم المسارات المتداخلة مثل products/details
  if (!app) {
    console.error("Element with id='app' not found!");
    return;
  }
  const pagePath = `pages/${page}.html`;
  const res = await fetch(pagePath);
  const html = await res.text();
  app.innerHTML = html;

  if (page === "home" || page === "") {
    await loadHomePage();
    history.pushState({ page: "home" }, "", `?page=home`);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  } else if (page === "products") {
    await loadProductsPage(category);
  } else if (page === "products/details") {
    await loadProductDetails(id);
    history.pushState({ page, id }, "", `?page=products/details&id=${id}`);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  } else if (page === "cart") {
    await loadCartPage();
    history.pushState({ page: "cart" }, "", `?page=cart`);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  } else if (page === "checkout") {
    await loadCheckoutPage();
    history.pushState({ page: "checkout" }, "", `?page=checkout`);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  }
}

// Mobile menu toggle functionality
function initMobileMenu() {
  const hamburgerBtn = document.getElementById("hamburger");
  const mobileMenuOverlay = document.getElementById("mobile-menu-overlay");
  const mobileMenuClose = document.getElementById("mobile-menu-close");
  const mobileMenuContainer = mobileMenuOverlay ? mobileMenuOverlay.querySelector('.mobile-menu-container') : null;

  function openMobileMenu() {
    if (mobileMenuOverlay) {
      mobileMenuOverlay.classList.remove("hidden");
    }
  }

  function closeMobileMenu() {
    if (mobileMenuOverlay) {
      mobileMenuOverlay.classList.add("hidden");
    }
  }

  // Open menu when hamburger is clicked
  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      openMobileMenu();
    });
  }

  // Close menu when close button is clicked
  if (mobileMenuClose) {
    mobileMenuClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeMobileMenu();
    });
  }

  // Handle scrolling - allow menu scroll first, then page scroll when menu ends
  if (mobileMenuContainer) {
    const menuContent = mobileMenuContainer.querySelector('.mobile-menu-content');
    
    if (menuContent) {
      let touchStartY = 0;
      let touchStartScrollTop = 0;
      
      // Handle touch events for mobile devices
      menuContent.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
        touchStartScrollTop = menuContent.scrollTop;
      }, { passive: true });
      
      menuContent.addEventListener('touchmove', (e) => {
        const element = menuContent;
        const currentY = e.touches[0].clientY;
        const deltaY = touchStartY - currentY;
        const isAtTop = element.scrollTop === 0;
        const isAtBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 5;
        
        // If scrolling up at top or scrolling down at bottom, allow page scroll
        if ((isAtTop && deltaY < 0) || (isAtBottom && deltaY > 0)) {
          return true;
        } else {
          e.stopPropagation();
        }
      }, { passive: true });
      
      // Track scroll events to allow page scroll when menu reaches end
      menuContent.addEventListener('scroll', (e) => {
        const element = e.target;
        const isAtTop = element.scrollTop === 0;
        const isAtBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 5;
        
        // When at top or bottom, allow page scroll
        if (isAtTop || isAtBottom) {
          element.style.overscrollBehavior = 'auto';
        } else {
          element.style.overscrollBehavior = 'contain';
        }
      }, { passive: true });
      
      // For wheel events (mouse/trackpad) - allow when at boundaries
      menuContent.addEventListener('wheel', (e) => {
        const element = e.target;
        const isAtTop = element.scrollTop === 0;
        const isAtBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 5;
        
        // Allow wheel to pass through when at boundaries
        if ((isAtTop && e.deltaY < 0) || (isAtBottom && e.deltaY > 0)) {
          return true;
        } else {
          e.stopPropagation();
        }
      }, { passive: false });
    }
  }

  // Close menu when clicking outside (on overlay background)
  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener("click", (e) => {
      // Only close if clicking directly on the overlay background, not on menu container
      if (e.target === mobileMenuOverlay) {
        closeMobileMenu();
      }
    });
  }

  // Prevent closing when interacting with menu container
  if (mobileMenuContainer) {
    mobileMenuContainer.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  }

  // Close menu when clicking on any menu link (except dropdown toggles)
  if (mobileMenuOverlay) {
    const menuLinks = mobileMenuOverlay.querySelectorAll('.mobile-menu-item[href]:not([href="#"])');
    menuLinks.forEach(link => {
      link.addEventListener("click", () => {
        // Small delay to allow navigation to happen
        setTimeout(closeMobileMenu, 100);
      });
    });
  }
}

// عند فتح الموقع
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  let page = params.get("page") || "home";
  const id = params.get("id");
  const category = params.get("category");
  const pageNum = parseInt(params.get("pageNum")) || 1;
  currentPage = pageNum;
  
  if (page === "details") {
    page = "products/details";
  }
  
  loadPage(page, id, category);
  
  // Initialize mobile menu
  initMobileMenu();
});

// دعم الرجوع / التقدم
window.addEventListener("popstate", (e) => {
  if (e.state && e.state.page) {
    currentPage = e.state.currentPage || 1;
    if (e.state.categories) {
      selectedCategories = [...e.state.categories];
    }
    if (e.state.sortBy !== undefined) {
      sortBy = e.state.sortBy;
    }
    if (e.state.sortOrder !== undefined) {
      sortOrder = e.state.sortOrder;
    }
    loadPage(e.state.page, e.state.id, null);
  } else {
    // قراءة من URL
    const params = new URLSearchParams(window.location.search);
    const page = params.get("page") || "home";
    const id = params.get("id");
    const categories = params.get("categories");
    if (categories) {
      selectedCategories = categories.split(",");
    }
    const pageNum = parseInt(params.get("pageNum")) || 1;
    sortBy = params.get("sortBy") || "";
    sortOrder = params.get("order") || "";
    currentPage = pageNum;
    loadPage(page, id, null);
  }
});

