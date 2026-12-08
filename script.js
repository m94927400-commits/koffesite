document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initScheduleStatus();
  initMenuTabs();
  initGalleryLightbox();
  initCopyAddress();
});

function initMobileNav() {
  const burger = document.getElementById("burgerBtn");
  const nav = document.getElementById("mainNav");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

function initScheduleStatus() {
  const pill = document.getElementById("openStatus");
  const text = document.getElementById("openStatusText");
  const hoursList = document.getElementById("hoursList");

  const now = new Date();
  const mskString = now.toLocaleString("en-US", { timeZone: "Europe/Moscow" });
  const msk = new Date(mskString);
  const day = msk.getDay(); // 0 = Sun, 6 = Sat
  const minutes = msk.getHours() * 60 + msk.getMinutes();

  const isWeekend = day === 0 || day === 6;
  const openMinute = isWeekend ? 9 * 60 : 8 * 60;
  const closeMinute = 21 * 60;

  if (hoursList) {
    hoursList.querySelectorAll("li").forEach((li) => {
      if (Number(li.dataset.day) === day) {
        li.classList.add("today");
      }
    });
  }

  if (!pill || !text) return;

  if (minutes >= openMinute && minutes < closeMinute) {
    pill.classList.remove("closed");
    text.textContent = "Открыто до 21:00";
  } else {
    pill.classList.add("closed");
    if (minutes < openMinute) {
      text.textContent = isWeekend ? "Откроется в 09:00" : "Откроется в 08:00";
    } else {
      const tomorrowWeekend = (day + 1) % 7 === 0 || (day + 1) % 7 === 6;
      text.textContent = tomorrowWeekend ? "Закрыто · с 09:00" : "Закрыто · с 08:00";
    }
  }
}

function initMenuTabs() {
  const menuData = window.ZERNA_MENU;
  const grid = document.getElementById("menuGrid");
  const notice = document.getElementById("demoNotice");
  const tabs = document.querySelectorAll(".menu-tab");
  if (!menuData || !grid) return;

  const renderCategory = (category) => {
    let items = [];
    let showDemoNotice = false;

    if (category === "all") {
      Object.values(menuData).forEach((section) => {
        if (section.hasDemoPrices) showDemoNotice = true;
        items = items.concat(section.items);
      });
    } else if (menuData[category]) {
      items = menuData[category].items;
      showDemoNotice = Boolean(menuData[category].hasDemoPrices);
    }

    if (notice) {
      notice.classList.toggle("visible", showDemoNotice);
    }

    grid.innerHTML = items.map(createMenuCard).join("");
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      renderCategory(tab.dataset.category);
    });
  });

  renderCategory("pizza");
}

function createMenuCard(item) {
  const priceText = `${item.pricePrefix || ""}${item.price.toLocaleString("ru-RU")} ₽`;
  const thumbHtml = item.image
    ? `<div class="menu-thumb"><img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.name)}" loading="lazy" /></div>`
    : "";
  const tagHtml = item.tag ? `<span class="menu-tag">${escapeHtml(item.tag)}</span>` : "";
  const demoHtml = item.demo ? `<span class="demo-pill">демо-цена</span>` : "";

  return `
    <article class="menu-card">
      ${thumbHtml}
      <div class="menu-info">
        <div class="menu-top">
          <h3 class="menu-title">${escapeHtml(item.name)}</h3>
          ${tagHtml}
        </div>
        ${item.meta ? `<div class="menu-meta">${escapeHtml(item.meta)}</div>` : ""}
        <p class="menu-desc">${escapeHtml(item.desc)}</p>
        <div class="menu-price-row">
          <span class="menu-price">${escapeHtml(priceText)}</span>
          ${demoHtml}
        </div>
      </div>
    </article>
  `;
}

function initGalleryLightbox() {
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const imgEl = document.getElementById("lightboxImg");
  const capEl = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  if (!items.length || !lightbox || !imgEl || !capEl) return;

  let currentIndex = 0;

  const showSlide = (idx) => {
    currentIndex = (idx + items.length) % items.length;
    const item = items[currentIndex];
    const img = item.querySelector("img");
    const cap = item.querySelector(".gallery-caption");
    imgEl.src = img.src;
    imgEl.alt = img.alt;
    capEl.textContent = cap ? cap.textContent : img.alt;
  };

  const open = (idx) => {
    showSlide(idx);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  items.forEach((item, idx) => {
    item.addEventListener("click", () => open(idx));
  });

  closeBtn?.addEventListener("click", close);
  prevBtn?.addEventListener("click", () => showSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => showSlide(currentIndex + 1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (e.key === "ArrowRight") showSlide(currentIndex + 1);
  });
}

function initCopyAddress() {
  const btn = document.getElementById("copyAddressBtn");
  const address = document.getElementById("cafeAddress");
  if (!btn || !address) return;

  btn.addEventListener("click", async () => {
    const text = address.textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
      const original = btn.textContent;
      btn.textContent = "Адрес скопирован";
      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    } catch {
      btn.textContent = text;
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(str) {
  return escapeHtml(str);
}
