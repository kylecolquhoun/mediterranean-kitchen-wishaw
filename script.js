/**
 * Mediterranean Kitchen — site configuration & interactivity
 */

const SITE_CONFIG = {
  phone: "01698521673",
  phoneDisplay: "01698 521673",
  // Update this URL when the Just Eat listing is confirmed
  justEatUrl: "https://www.just-eat.co.uk/restaurants-aks-mediterranean-kitchen-wishaw/menu",
  googleMapsUrl: "https://www.google.com/maps/place/163+Main+St,+Wishaw+ML2+7AU",
  openingHours: {
    0: null, // Sunday — handled below (0 = Sunday in JS)
    1: null, // Monday
    2: null, // Tuesday
    3: { open: 16, close: 22 }, // Wednesday
    4: { open: 16, close: 22 }, // Thursday
    5: { open: 16, close: 22 }, // Friday
    6: { open: 16, close: 22 }, // Saturday
  },
};

// Sunday uses index 0
SITE_CONFIG.openingHours[0] = { open: 16, close: 22 };

document.addEventListener("DOMContentLoaded", () => {
  initJustEatLinks();
  initNavigation();
  initMenu();
  initReviews();
  initOpenStatus();
  initRevealAnimations();
  initFooterYear();
  initHeaderScroll();
});

function initJustEatLinks() {
  const ids = [
    "headerJustEat",
    "heroJustEat",
    "menuJustEat",
    "orderJustEat",
    "bannerJustEat",
    "footerJustEat",
    "mobileJustEat",
  ];

  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.href = SITE_CONFIG.justEatUrl;
    }
  });
}

function initNavigation() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  const backdrop = document.getElementById("navBackdrop");
  const links = nav.querySelectorAll("a");

  function setNavOpen(isOpen) {
    nav.classList.toggle("open", isOpen);
    toggle.classList.toggle("active", isOpen);
    document.body.classList.toggle("nav-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

    if (backdrop) {
      backdrop.hidden = !isOpen;
      backdrop.setAttribute("aria-hidden", String(!isOpen));
    }
  }

  toggle.addEventListener("click", () => {
    setNavOpen(!nav.classList.contains("open"));
  });

  if (backdrop) {
    backdrop.addEventListener("click", () => setNavOpen(false));
  }

  links.forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });
}

function initMenu() {
  const filtersContainer = document.getElementById("menuFilters");
  const grid = document.getElementById("menuGrid");
  let activeCategory = "all";

  MENU_DATA.categories.forEach((cat, index) => {
    const btn = document.createElement("button");
    btn.className = `filter-btn${index === 0 ? " active" : ""}`;
    btn.textContent = cat.label;
    btn.dataset.category = cat.id;
    btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    btn.addEventListener("click", () => setActiveCategory(cat.id));
    filtersContainer.appendChild(btn);
  });

  MENU_DATA.items.forEach((item) => {
    const card = document.createElement("article");
    const unavailable = item.price.toLowerCase() === "unavailable";
    card.className = `menu-item${unavailable ? " menu-item--unavailable" : ""}`;
    card.dataset.category = item.category;

    const tags = [];
    if (item.popular) tags.push('<span class="menu-tag menu-tag--popular">Popular</span>');
    if (item.vegetarian) tags.push('<span class="menu-tag menu-tag--veg">Vegetarian</span>');
    if (item.spicy) tags.push('<span class="menu-tag menu-tag--spicy">Spicy</span>');

    card.innerHTML = `
      <div class="menu-item-header">
        <h3>${escapeHtml(item.name)}</h3>
        <span class="menu-price${unavailable ? " menu-price--unavailable" : ""}">${escapeHtml(item.price)}</span>
      </div>
      <p>${escapeHtml(item.description)}</p>
      ${tags.length ? `<div class="menu-tags">${tags.join("")}</div>` : ""}
      <div class="menu-item-footer">
        ${
          unavailable
            ? '<span class="menu-unavailable-label">Currently unavailable</span>'
            : `<a href="${SITE_CONFIG.justEatUrl}" class="btn btn-gold btn-menu-order" target="_blank" rel="noopener noreferrer">Order on Just Eat</a>`
        }
      </div>
    `;

    grid.appendChild(card);
  });

  function setActiveCategory(category) {
    activeCategory = category;

    filtersContainer.querySelectorAll(".filter-btn").forEach((btn) => {
      const isActive = btn.dataset.category === category;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    grid.querySelectorAll(".menu-item").forEach((item) => {
      const show = category === "all" || item.dataset.category === category;
      item.classList.toggle("hidden", !show);
    });
  }

  setActiveCategory("all");
}

function initReviews() {
  const carousel = document.getElementById("reviewsCarousel");
  const dotsContainer = document.getElementById("carouselDots");
  const prevBtn = document.getElementById("reviewPrev");
  const nextBtn = document.getElementById("reviewNext");

  let currentIndex = 0;
  let autoTimer = null;

  const track = document.createElement("div");
  track.className = "reviews-track";
  track.style.width = `${REVIEWS_DATA.length * 100}%`;

  REVIEWS_DATA.forEach((review, index) => {
    const card = document.createElement("article");
    card.className = "review-card";
    card.style.flex = `0 0 ${100 / REVIEWS_DATA.length}%`;
    card.innerHTML = `
      <div class="review-stars" aria-label="${review.rating} out of 5 stars">${"★".repeat(review.rating)}</div>
      <blockquote class="review-text">"${escapeHtml(review.text)}"</blockquote>
      <p class="review-author">${escapeHtml(review.name)}</p>
      <p class="review-source">${escapeHtml(review.source)} Review</p>
    `;
    track.appendChild(card);

    const dot = document.createElement("button");
    dot.className = `carousel-dot${index === 0 ? " active" : ""}`;
    dot.setAttribute("aria-label", `Go to review ${index + 1}`);
    dot.addEventListener("click", () => goTo(index));
    dotsContainer.appendChild(dot);
  });

  carousel.appendChild(track);

  function goTo(index) {
    currentIndex = (index + REVIEWS_DATA.length) % REVIEWS_DATA.length;
    const offset = (currentIndex * 100) / REVIEWS_DATA.length;
    track.style.transform = `translateX(-${offset}%)`;

    dotsContainer.querySelectorAll(".carousel-dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === currentIndex);
    });
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoTimer = setInterval(() => goTo(currentIndex + 1), 5000);
  }

  function stopAutoPlay() {
    if (autoTimer) clearInterval(autoTimer);
  }

  prevBtn.addEventListener("click", () => {
    goTo(currentIndex - 1);
    startAutoPlay();
  });

  nextBtn.addEventListener("click", () => {
    goTo(currentIndex + 1);
    startAutoPlay();
  });

  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);

  let touchStartX = 0;
  carousel.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
    stopAutoPlay();
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? currentIndex + 1 : currentIndex - 1);
    }
    startAutoPlay();
  }, { passive: true });

  startAutoPlay();
}

function initOpenStatus() {
  const badge = document.getElementById("openStatusBadge");
  const hoursStatus = document.getElementById("hoursStatus");
  const now = new Date();
  const day = now.getDay();
  const hours = SITE_CONFIG.openingHours[day];
  const currentHour = now.getHours() + now.getMinutes() / 60;

  if (!hours) {
    badge.textContent = "Closed Today";
    badge.classList.add("closed");
    hoursStatus.textContent = "We're closed today. Open Wed–Sun, 4pm–10pm.";
    return;
  }

  const isOpen = currentHour >= hours.open && currentHour < hours.close;

  if (isOpen) {
    badge.textContent = "Open Now";
    badge.classList.add("open");
    hoursStatus.textContent = `We're open until ${formatHour(hours.close)} today.`;
  } else if (currentHour < hours.open) {
    badge.textContent = "Opens Later Today";
    badge.classList.add("closed");
    hoursStatus.textContent = `We open at ${formatHour(hours.open)} today.`;
  } else {
    badge.textContent = "Closed Now";
    badge.classList.add("closed");
    hoursStatus.textContent = getNextOpenMessage(day);
  }
}

function getNextOpenMessage(currentDay) {
  for (let i = 1; i <= 7; i++) {
    const checkDay = (currentDay + i) % 7;
    const hours = SITE_CONFIG.openingHours[checkDay];
    if (hours) {
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      return `We reopen ${days[checkDay]} at ${formatHour(hours.open)}.`;
    }
  }
  return "Check our opening hours below.";
}

function formatHour(hour) {
  const h = Math.floor(hour);
  const suffix = h >= 12 ? "pm" : "am";
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${display}${suffix}`;
}

function initRevealAnimations() {
  const reveals = document.querySelectorAll(".reveal");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reveals.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  reveals.forEach((el) => observer.observe(el));
}

function initFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    },
    { passive: true }
  );
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
