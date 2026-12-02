"use strict";

document.documentElement.classList.add("js");

const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-navigation]");
const backToTop = document.querySelector("[data-back-to-top]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (document.body.classList.contains("home-page") && window.location.hash === "#menu") {
  document.body.classList.add("is-menu-arrival");
}

function closeMenu() {
  if (!menuToggle || !navigation) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open mobile menu");
  navigation.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  document.documentElement.classList.remove("menu-open");
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open mobile menu" : "Close mobile menu");
    navigation.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
    document.documentElement.classList.toggle("menu-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || event.defaultPrevented) return;
  const link = event.target.closest("a[href]");
  if (!link || link.target === "_blank" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin) return;
  const isMenuNavigation = destination.hash === "#menu" && destination.pathname.toLowerCase().endsWith("/index.html");
  if (destination.pathname === window.location.pathname && destination.search === window.location.search) {
    if (isMenuNavigation) document.body.classList.add("is-menu-arrival");
    return;
  }

  event.preventDefault();
  if (isMenuNavigation) document.body.classList.add("is-menu-leaving");
  document.body.classList.add("is-leaving");
  const navigationDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : isMenuNavigation ? 240 : 430;
  window.setTimeout(() => window.location.assign(destination.href), navigationDelay);
});

document.querySelectorAll("main section :is(h1, h2)").forEach((heading) => {
  if (!heading.closest("[data-reveal]")) heading.dataset.reveal = "fade-up";
});

const revealElements = document.querySelectorAll("[data-reveal]");
revealElements.forEach((element) => {
  const delay = Number(element.dataset.delay);
  if (Number.isFinite(delay) && delay > 0) element.style.setProperty("--reveal-delay", `${delay}ms`);
});

if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -36px 0px" });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const counterElements = document.querySelectorAll("[data-counter]");
const runCounter = (element) => {
  const target = Number(element.dataset.counter);
  if (!Number.isFinite(target)) return;
  if (reducedMotion) {
    element.textContent = target.toLocaleString("en-US");
    return;
  }
  const duration = 1500;
  const startedAt = performance.now();
  const update = (now) => {
    const progress = Math.min((now - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    element.textContent = Math.round(target * eased).toLocaleString("en-US");
    if (progress < 1) window.requestAnimationFrame(update);
  };
  window.requestAnimationFrame(update);
};

if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      runCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.65 });
  counterElements.forEach((counter) => {
    counter.textContent = "0";
    counterObserver.observe(counter);
  });
}

const carousel = document.querySelector("[data-carousel]");
if (carousel) {
  const slides = Array.from(carousel.querySelectorAll("[data-slide]"));
  const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
  const previous = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  let activeIndex = 0;
  let timer;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, dotIndex) => {
      const active = dotIndex === activeIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", String(active));
    });
  };

  const startAutoplay = () => {
    if (reducedMotion || slides.length < 2) return;
    window.clearInterval(timer);
    timer = window.setInterval(() => showSlide(activeIndex + 1), 6500);
  };

  previous?.addEventListener("click", () => { showSlide(activeIndex - 1); startAutoplay(); });
  next?.addEventListener("click", () => { showSlide(activeIndex + 1); startAutoplay(); });
  dots.forEach((dot) => dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.carouselDot));
    startAutoplay();
  }));
  carousel.addEventListener("mouseenter", () => window.clearInterval(timer));
  carousel.addEventListener("mouseleave", startAutoplay);
  carousel.addEventListener("focusin", () => window.clearInterval(timer));
  carousel.addEventListener("focusout", startAutoplay);
  showSlide(0);
  startAutoplay();
}

const newsletterForm = document.querySelector("[data-newsletter]");
if (newsletterForm) {
  const emailInput = newsletterForm.querySelector('input[type="email"]');
  const message = newsletterForm.querySelector("[data-form-message]");
  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!emailInput || !message) return;
    if (!emailInput.value.trim() || !emailInput.validity.valid) {
      message.textContent = "Please enter a valid email address.";
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.focus();
      return;
    }
    emailInput.removeAttribute("aria-invalid");
    message.textContent = "Thanks for subscribing!";
    newsletterForm.reset();
  });
  emailInput?.addEventListener("input", () => {
    emailInput.removeAttribute("aria-invalid");
    if (message) message.textContent = "";
  });
}

const tiltCards = document.querySelectorAll("[data-tilt]");
if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const rotateY = (x - 0.5) * 5;
      const rotateX = (0.5 - y) * 5;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

const parallaxImages = document.querySelectorAll("[data-parallax]");
if (!reducedMotion && parallaxImages.length) {
  let ticking = false;
  const updateParallax = () => {
    const scrollY = window.scrollY;
    parallaxImages.forEach((image) => {
      const speed = Number(image.dataset.parallax) || 0;
      image.style.setProperty("--parallax-y", `${scrollY * speed}px`);
    });
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateParallax);
  }, { passive: true });
}

const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = Array.from(document.querySelectorAll(".primary-navigation a[href^='#']"));
if ("IntersectionObserver" in window && navLinks.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const activeId = entry.target.id;
      navLinks.forEach((link) => {
        const active = link.hash === `#${activeId}`;
        link.classList.toggle("is-current", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));
}

let scrollTicking = false;
const updateScrollState = () => {
  const scrolled = window.scrollY > 24;
  header?.classList.toggle("is-scrolled", scrolled);
  backToTop?.classList.toggle("is-visible", window.scrollY > 500);
  scrollTicking = false;
};
window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(updateScrollState);
}, { passive: true });
updateScrollState();
