const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
    rootMargin: "0px 0px -5% 0px",
  }
);

revealElements.forEach((element) => {
  observer.observe(element);
});

/* Подсветка пункта меню по текущей секции */
const SECTION_SCROLL_ORDER = [
  "hero",
  "about",
  "services",
  "approach",
  "projects",
  "testimonials",
  "why-me",
  "stack",
  "audience",
  "manifesto",
  "cta",
  "contacts",
];
const NAV_SECTION_IDS = new Set([
  "hero",
  "about",
  "services",
  "approach",
  "projects",
  "testimonials",
  "contacts",
]);
const navLinks = document.querySelectorAll("[data-section]");

function updateNavActive() {
  const offset = 140;
  const y = window.scrollY + offset;
  let current = "hero";

  for (const id of SECTION_SCROLL_ORDER) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.offsetTop <= y) {
      current = id;
    }
  }

  if (!NAV_SECTION_IDS.has(current)) {
    let idx = SECTION_SCROLL_ORDER.indexOf(current);
    while (idx >= 0 && !NAV_SECTION_IDS.has(SECTION_SCROLL_ORDER[idx])) {
      idx -= 1;
    }
    current = idx >= 0 ? SECTION_SCROLL_ORDER[idx] : "hero";
  }

  navLinks.forEach((link) => {
    link.classList.toggle("nav-active", link.dataset.section === current);
  });
}

let navTicking = false;
window.addEventListener("scroll", () => {
  if (!navTicking) {
    window.requestAnimationFrame(() => {
      updateNavActive();
      navTicking = false;
    });
    navTicking = true;
  }
});
window.addEventListener("resize", updateNavActive);
updateNavActive();

/* Главный заголовок: один оффер за раз — набор до конца, пауза, стирание, следующий */
const HERO_OFFERS = [
  "Я создаю сайты, интерфейсы,\nи digital-проекты,\nкоторые выглядят как вайб,\nа работают как система.",
  "Я сделаю сайт, который будет выделяться.",
  "Твой бизнес заслуживает того, чтобы быть замеченным.",
  "Я превращаю идеи в стильные и удобные решения.",
  "Каждый проект — это уникальная визуальная история.",
  "Ты получишь сайт, который будет работать на твою аудиторию.",
];

const HERO_TYPING_MS = 62;
const HERO_DELETE_MS = 40;
const HERO_PAUSE_AFTER_FULL_MS = 2600;
const HERO_PAUSE_BETWEEN_OFFERS_MS = 900;
const HERO_TYPING_START_DELAY_MS = 520;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function whenHeroReady(callback) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  if (hero.classList.contains("show")) {
    callback();
    return;
  }

  const mo = new MutationObserver(() => {
    if (hero.classList.contains("show")) {
      mo.disconnect();
      callback();
    }
  });
  mo.observe(hero, { attributes: true, attributeFilter: ["class"] });
}

function initHeroTitleTyping() {
  const hero = document.querySelector(".hero");
  if (!hero || hero.dataset.heroTitleReady === "1") return;
  hero.dataset.heroTitleReady = "1";

  const title = hero.querySelector(".hero-title");
  const line = hero.querySelector(".hero-title-line");
  const inner = hero.querySelector(".hero-title-line-inner");

  if (!title || !line || !inner) return;

  if (prefersReducedMotion()) {
    inner.textContent = HERO_OFFERS[0];
    line.classList.remove("is-typing");
    line.classList.add("typed-done");
    return;
  }

  let offerIdx = 0;

  function runType() {
    const text = HERO_OFFERS[offerIdx];
    let i = 0;
    line.classList.add("is-typing");
    line.classList.remove("typed-done");

    function typeTick() {
      if (i < text.length) {
        inner.textContent = text.slice(0, i + 1);
        i += 1;
        setTimeout(typeTick, HERO_TYPING_MS);
      } else {
        inner.textContent = text;
        setTimeout(runDelete, HERO_PAUSE_AFTER_FULL_MS);
      }
    }

    typeTick();
  }

  function runDelete() {
    const text = HERO_OFFERS[offerIdx];
    let len = text.length;

    function deleteTick() {
      if (len > 0) {
        len -= 1;
        inner.textContent = text.slice(0, len);
        setTimeout(deleteTick, HERO_DELETE_MS);
      } else {
        inner.textContent = "";
        offerIdx = (offerIdx + 1) % HERO_OFFERS.length;
        setTimeout(runType, HERO_PAUSE_BETWEEN_OFFERS_MS);
      }
    }

    deleteTick();
  }

  setTimeout(runType, HERO_TYPING_START_DELAY_MS);
}

whenHeroReady(() => {
  initHeroTitleTyping();
});

/* Модальная форма обратной связи */
(function initContactModal() {
  const dialog = document.getElementById("contact-dialog");
  const form = document.getElementById("contact-form");
  if (!dialog || !form) return;

  const openers = document.querySelectorAll(".js-open-contact-modal");
  const closeBtn = dialog.querySelector("[data-close-contact-modal]");
  let lastFocusEl = null;

  function openModal() {
    lastFocusEl = document.activeElement;
    if (typeof dialog.showModal !== "function") return;
    dialog.showModal();
    window.setTimeout(() => {
      const first = form.querySelector("input:not([type='checkbox'])");
      first?.focus();
    }, 0);
  }

  function closeModal() {
    if (typeof dialog.close === "function") {
      dialog.close();
    }
  }

  openers.forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  closeBtn?.addEventListener("click", closeModal);

  dialog.addEventListener("close", () => {
    form.reset();
    if (lastFocusEl && typeof lastFocusEl.focus === "function") {
      lastFocusEl.focus();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const nameEl = document.getElementById("contact-name");
    const emailEl = document.getElementById("contact-email");
    const phoneEl = document.getElementById("contact-phone");
    const name = nameEl?.value.trim() ?? "";
    const email = emailEl?.value.trim() ?? "";
    const phone = phoneEl?.value.trim() ?? "";
    const body = `Имя: ${name}\nEmail: ${email}\nТелефон: ${phone}`;
    const subject = encodeURIComponent("Заявка с портфолио");
    window.location.href = `mailto:junja05@mail.ru?subject=${subject}&body=${encodeURIComponent(body)}`;
    closeModal();
  });
})();
