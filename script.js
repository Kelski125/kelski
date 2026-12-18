// Kelski Digital Hub — interactions
// Update these values before publishing your website.
const SITE_CONFIG = {
  contactEmail: "kelski@gmail.com"
};

document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const navLinks = document.querySelectorAll(".nav-link, .nav-button");

  // Mobile navigation
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        document.body.classList.remove("menu-open");
      });
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        document.body.classList.remove("menu-open");
      }
    });
  }

  // Reveal elements as they enter the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("in-view"));
  }

  // Portfolio category filters.
  const filterButtons = document.querySelectorAll(".filter-button");
  const projectCards = document.querySelectorAll(".project-card");
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach(item => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      projectCards.forEach(card => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  });

  // Active navigation item based on the visible section.
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Back-to-top visibility.
  const topButton = document.querySelector(".back-to-top");
  const updateTopButton = () => {
    if (topButton) topButton.classList.toggle("visible", window.scrollY > 550);
  };
  window.addEventListener("scroll", updateTopButton, { passive: true });
  updateTopButton();

  // Dynamic footer year.
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Contact form: prepares an email in the visitor's email application.
  const form = document.getElementById("project-form");
  const status = document.getElementById("form-status");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      if (!SITE_CONFIG.contactEmail || SITE_CONFIG.contactEmail.includes("kelski@gmail.com")) {
        status.textContent = "Please set your real business email in script.js before using the enquiry form.";
        status.style.color = "#b45b20";
        return;
      }

      const data = new FormData(form);
      const subject = `Project enquiry — ${data.get("service")}`;
      const body = [
        `Name: ${data.get("name")}`,
        `Email: ${data.get("email")}`,
        `Service: ${data.get("service")}`,
        "",
        "Project details:",
        data.get("message")
      ].join("\n");

      const mailto = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = "Opening your email application…";
      window.location.href = mailto;
    });
  }

  // Keep displayed email links aligned with the configured address.
  if (SITE_CONFIG.contactEmail) {
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      link.href = `mailto:${SITE_CONFIG.contactEmail}`;
      if (link.id === "contact-email") link.textContent = `${SITE_CONFIG.contactEmail} ↗`;
    });
  }

  // Scroll progress bar.
  const progressBar = document.getElementById("scroll-progress");
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Stagger reveal animations for grid/card groups.
  const staggerGroups = [
    ".services-grid .service-card",
    ".portfolio-grid .project-card",
    ".why-points .why-point",
    ".hero-stats .hero-stat"
  ];
  staggerGroups.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.style.setProperty("--reveal-delay", `${Math.min(index * 0.08, 0.4)}s`);
    });
  });

  // Portfolio lightbox modal.
  const modal = document.getElementById("project-modal");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalDescription = document.getElementById("modal-description");
  const modalLiveLink = document.getElementById("modal-live-link");
  const modalCta = document.getElementById("modal-cta");
  const projectButtons = document.querySelectorAll(".project-card-btn");
  let lastFocusedProject = null;

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedProject) lastFocusedProject.focus();
  };

  const openModal = (button) => {
    if (!modal) return;
    lastFocusedProject = button;
    modalImage.src = button.dataset.image || "";
    modalImage.alt = button.dataset.title || "Project preview";
    modalCategory.textContent = button.dataset.categoryLabel || "";
    modalTitle.textContent = button.dataset.title || "";
    modalDescription.textContent = button.dataset.description || "";
    const liveUrl = button.dataset.url;
    if (liveUrl) {
      modalLiveLink.href = liveUrl;
      modalLiveLink.hidden = false;
    } else {
      modalLiveLink.hidden = true;
      modalLiveLink.removeAttribute("href");
    }
    const service = button.dataset.service || "";
    if (modalCta) {
      modalCta.href = "#contact";
      modalCta.dataset.prefill = service;
    }
    modal.hidden = false;
    document.body.classList.add("modal-open");
    const closeBtn = modal.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.focus();
  };

  projectButtons.forEach(btn => {
    btn.addEventListener("click", () => openModal(btn));
  });

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-modal]")) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  // Prefill service when coming from a service card / modal CTA.
  const serviceSelect = document.getElementById("service");
  const applyPrefill = (value) => {
    if (!serviceSelect || !value) return;
    const options = Array.from(serviceSelect.options);
    const match = options.find(opt => opt.textContent.trim().toLowerCase() === value.trim().toLowerCase());
    if (match) {
      serviceSelect.value = match.value;
      serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };
  document.querySelectorAll("[data-prefill]").forEach(el => {
    el.addEventListener("click", () => {
      applyPrefill(el.dataset.prefill);
      if (modal && !modal.hidden && el.id === "modal-cta") closeModal();
    });
  });
});