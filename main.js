const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");

function onScroll() {
  header?.classList.toggle("scrolled", window.scrollY > 12);
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

toggle?.addEventListener("click", () => {
  const open = header?.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(Boolean(open)));
});

document.querySelectorAll(".mobile-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    header?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  });
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

document.querySelectorAll("[data-download]").forEach((link) => {
  link.addEventListener("click", () => {
    const target = link.getAttribute("href");
    if (!target) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "download", target });
  });
});
