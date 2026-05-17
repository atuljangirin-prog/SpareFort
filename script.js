(function () {
  "use strict";

  const doc = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  // Update these two contact constants if SpareFort changes its Gmail or WhatsApp number.
  const BUSINESS_EMAIL = "atuljangir.in@gmail.com";
  const BUSINESS_WHATSAPP_NUMBER = "919587122128";

  const runWhenReady = (callback) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  };

  runWhenReady(() => {
    initAos();
    initHeroMotion();
    initNavigation();
    initTheme();
    initCounters();
    initProductFilters();
    initFaq();
    initContactForm();
    initNewsletter();
    initLightbox();
    initSwiper();
    initScrollUi();
    initCursorGlow();
    initParticles();
  });

  function initAos() {
    if (!window.AOS) return;

    $$("[data-aos]").forEach((element) => {
      element.dataset.aosDelay = "0";
      element.dataset.aosOffset = "0";
      element.dataset.aosDuration = "220";
      element.dataset.aosAnchorPlacement = "top-bottom";
    });

    AOS.init({
      duration: 220,
      easing: "ease-out-cubic",
      offset: 0,
      once: true,
      mirror: false,
      delay: 0,
      anchorPlacement: "top-bottom",
      throttleDelay: 24,
      debounceDelay: 50,
      disable: () => prefersReducedMotion || window.innerWidth < 768
    });

    window.setTimeout(() => AOS.refreshHard(), 120);
  }

  function initHeroMotion() {
    if (!window.gsap || prefersReducedMotion) return;

    const title = $(".hero-title");
    const subtitle = $(".hero-subtitle");
    const lead = $(".hero-lead");
    const actions = $(".hero-actions");
    const visual = $(".hero-visual");
    const floatingCards = $$(".floating-card");

    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(title, { y: 26, opacity: 0, duration: 0.55 })
      .from([subtitle, lead], { y: 18, opacity: 0, duration: 0.42, stagger: 0.05 }, "-=0.28")
      .from(actions, { y: 12, opacity: 0, duration: 0.34 }, "-=0.22")
      .from(visual, { x: 24, opacity: 0, duration: 0.5 }, "-=0.34");

    floatingCards.forEach((card, index) => {
      gsap.to(card, {
        y: index % 2 === 0 ? -12 : 12,
        duration: 3.2 + index * 0.25,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });
  }

  function initNavigation() {
    const header = $("#siteHeader");
    const toggle = $("#mobileToggle");
    const panel = $("#navPanel");
    const links = $$(".nav-panel a");
    const sections = links
      .map((link) => {
        const target = $(link.getAttribute("href"));
        return target ? { link, target } : null;
      })
      .filter(Boolean);

    if (toggle && panel) {
      toggle.addEventListener("click", () => {
        const isOpen = panel.classList.toggle("open");
        toggle.classList.toggle("active", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      links.forEach((link) => {
        link.addEventListener("click", () => {
          panel.classList.remove("open");
          toggle.classList.remove("active");
          toggle.setAttribute("aria-expanded", "false");
        });
      });

      document.addEventListener("click", (event) => {
        if (!panel.classList.contains("open")) return;
        if (panel.contains(event.target) || toggle.contains(event.target)) return;

        panel.classList.remove("open");
        toggle.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
      });
    }

    if (sections.length) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          sections.forEach(({ link }) => link.classList.remove("active"));
          const active = sections.find(({ target }) => target === entry.target);
          if (active) active.link.classList.add("active");
        });
      }, {
        rootMargin: "-45% 0px -45% 0px",
        threshold: 0
      });

      sections.forEach(({ target }) => observer.observe(target));
    }

    let lastHeaderState = null;
    const setHeaderState = () => {
      if (!header) return;
      const shouldBeScrolled = window.scrollY > 18;
      if (shouldBeScrolled === lastHeaderState) return;
      header.classList.toggle("scrolled", shouldBeScrolled);
      lastHeaderState = shouldBeScrolled;
    };

    setHeaderState();
    addRafScrollHandler(setHeaderState);
  }

  function initTheme() {
    const toggle = $("#themeToggle");
    if (!toggle) return;

    const storedTheme = localStorage.getItem("sparefort-theme");
    if (storedTheme === "light" || storedTheme === "dark") {
      doc.dataset.theme = storedTheme;
    }

    const syncIcon = () => {
      const isDark = doc.dataset.theme !== "light";
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.innerHTML = isDark
        ? '<i class="fa-solid fa-moon"></i>'
        : '<i class="fa-solid fa-sun"></i>';
    };

    syncIcon();

    toggle.addEventListener("click", () => {
      const nextTheme = doc.dataset.theme === "light" ? "dark" : "light";
      doc.dataset.theme = nextTheme;
      localStorage.setItem("sparefort-theme", nextTheme);
      syncIcon();
    });
  }

  function initCounters() {
    const counters = $$(".counter");
    if (!counters.length) return;

    const animateCounter = (counter) => {
      if (counter.dataset.done === "true") return;
      counter.dataset.done = "true";

      const target = Number(counter.dataset.target || "0");
      const suffix = counter.dataset.suffix || "";
      const duration = prefersReducedMotion ? 1 : 620;
      const start = performance.now();

      const tick = (time) => {
        const progress = Math.min((time - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        counter.textContent = `${value.toLocaleString("en-IN")}${suffix}`;

        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    counters.forEach((counter) => observer.observe(counter));
  }

  function initProductFilters() {
    const buttons = $$(".filter-btn");
    const cards = $$(".product-card");
    if (!buttons.length || !cards.length) return;

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        buttons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");

        cards.forEach((card) => {
          const shouldShow = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("hide", !shouldShow);
        });

        if (window.AOS) AOS.refreshHard();
      });
    });
  }

  function initFaq() {
    const items = $$(".faq-item");
    if (!items.length) return;

    items.forEach((item) => {
      const button = $(".faq-question", item);
      const answer = $(".faq-answer", item);
      if (!button || !answer) return;

      button.addEventListener("click", () => {
        const isActive = item.classList.contains("active");

        items.forEach((other) => {
          const otherAnswer = $(".faq-answer", other);
          const otherButton = $(".faq-question", other);
          other.classList.remove("active");
          if (otherAnswer) otherAnswer.style.maxHeight = "0px";
          if (otherButton) otherButton.setAttribute("aria-expanded", "false");
        });

        if (!isActive) {
          item.classList.add("active");
          answer.style.maxHeight = `${answer.scrollHeight}px`;
          button.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function initContactForm() {
    const form = $("#contact-form");
    const status = $("#formStatus");
    const sendOptions = $("#sendOptions");
    const sendGmail = $("#sendGmail");
    const sendWhatsapp = $("#sendWhatsapp");
    if (!form) return;

    const button = $(".form-submit", form);
    const buttonHtml = button ? button.innerHTML : "";
    const fields = $$(".field", form);
    const hideSendOptions = () => {
      if (sendOptions) sendOptions.hidden = true;
    };

    fields.forEach((field) => {
      const control = $("input, textarea, select", field);
      if (!control) return;

      const syncFilled = () => {
        field.classList.toggle("filled", Boolean(control.value));
        hideSendOptions();
        if (status) status.textContent = "";
        if (button && buttonHtml) button.innerHTML = buttonHtml;
      };

      control.addEventListener("input", syncFilled);
      control.addEventListener("change", syncFilled);
      syncFilled();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let isValid = true;

      fields.forEach((field) => {
        const control = $("input, textarea, select", field);
        const message = $("small", field);
        if (!control) return;

        let error = "";
        const value = control.value.trim();

        if (control.required && !value) {
          error = "This field is required.";
        } else if (control.name === "phone" && value && !/^[+()\-\s0-9]{8,16}$/.test(value)) {
          error = "Enter a valid phone number.";
        } else if (control.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = "Enter a valid email address.";
        }

        field.classList.toggle("error", Boolean(error));
        if (message) message.textContent = error;
        if (error) isValid = false;
      });

      if (!isValid) {
        hideSendOptions();
        if (status) {
          status.style.color = "var(--danger)";
          status.textContent = "Please fix the highlighted fields.";
        }
        return;
      }

      const formData = new FormData(form);
      const request = {
        name: String(formData.get("name") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        service: String(formData.get("service") || "").trim(),
        message: String(formData.get("message") || "").trim()
      };
      const message = [
        "New SpareFort Service Request",
        "",
        `Name: ${request.name}`,
        `Phone: ${request.phone}`,
        `Email: ${request.email}`,
        `Service Required: ${request.service}`,
        "",
        "Message:",
        request.message
      ].join("\n");
      const subject = encodeURIComponent(`SpareFort Service Request - ${request.service}`);
      const body = encodeURIComponent(message);

      if (sendGmail) {
        sendGmail.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(BUSINESS_EMAIL)}&su=${subject}&body=${body}`;
      }

      if (sendWhatsapp) {
        sendWhatsapp.href = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${body}`;
      }

      if (sendOptions) {
        sendOptions.hidden = false;
      }

      if (button) {
        button.innerHTML = '<span>Message Ready</span><i class="fa-solid fa-circle-check"></i>';
      }

      if (status) {
        status.style.color = "var(--green)";
        status.textContent = "Choose Gmail or WhatsApp to send your filled details.";
      }
    });
  }

  function initNewsletter() {
    const form = $(".newsletter-form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("input", form);
      if (input) input.value = "";
    });
  }

  function initLightbox() {
    const lightbox = $("#lightbox");
    if (!lightbox) return;

    const image = $("img", lightbox);
    const caption = $("p", lightbox);
    const close = $(".lightbox-close", lightbox);

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
    };

    $$(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        if (image) {
          image.src = item.dataset.img || "";
          image.alt = item.dataset.title || "Gallery preview";
        }
        if (caption) caption.textContent = item.dataset.title || "";

        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
      });
    });

    if (close) close.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("active")) {
        closeLightbox();
      }
    });
  }

  function initSwiper() {
    if (!window.Swiper) return;

    new Swiper(".testimonial-swiper", {
      slidesPerView: 1,
      spaceBetween: 18,
      speed: 650,
      loop: true,
      grabCursor: true,
      autoplay: prefersReducedMotion ? false : {
        delay: 3600,
        disableOnInteraction: false
      },
      pagination: {
        el: ".swiper-pagination",
        clickable: true
      },
      breakpoints: {
        760: {
          slidesPerView: 2
        },
        1080: {
          slidesPerView: 3
        }
      }
    });
  }

  function initScrollUi() {
    const progress = $("#scrollProgress");
    const topButton = $("#scrollTop");
    let lastTopVisible = false;

    const update = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
      if (progress) progress.style.width = `${percent}%`;

      if (topButton) {
        const shouldShow = window.scrollY > 520;
        if (shouldShow !== lastTopVisible) {
          topButton.classList.toggle("visible", shouldShow);
          lastTopVisible = shouldShow;
        }
      }
    };

    update();
    addRafScrollHandler(update);

    if (topButton) {
      topButton.addEventListener("click", () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      });
    }
  }

  function initCursorGlow() {
    const glow = $("#cursorGlow");
    if (!glow || prefersReducedMotion || isCoarsePointer) return;

    let x = 0;
    let y = 0;
    let raf = 0;

    const render = () => {
      glow.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = 0;
    };

    window.addEventListener("pointermove", (event) => {
      x = event.clientX;
      y = event.clientY;
      glow.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      glow.style.opacity = "0";
    });
  }

  function initParticles() {
    const canvas = $("#particleCanvas");
    const hero = $(".hero-section");
    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let animationId = 0;
    let isVisible = true;
    let lastFrame = 0;

    const particleCount = () => {
      if (window.innerWidth < 640) return 20;
      if (window.innerWidth < 1024) return 34;
      return 52;
    };

    const createParticle = () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      size: Math.random() * 1.6 + 0.6,
      alpha: Math.random() * 0.45 + 0.18
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || hero.offsetHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const total = particleCount();
      particles = Array.from({ length: total }, createParticle);
    };

    const draw = (time) => {
      if (!isVisible || document.hidden) {
        animationId = requestAnimationFrame(draw);
        return;
      }

      if (time - lastFrame < 32) {
        animationId = requestAnimationFrame(draw);
        return;
      }

      lastFrame = time;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const particle = particles[i];
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > height) particle.vy *= -1;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(32, 216, 255, ${particle.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const other = particles[j];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 118) {
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(32, 216, 255, ${0.11 * (1 - dist / 118)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    const visibilityObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
    }, { threshold: 0.01 });

    resize();
    visibilityObserver.observe(hero);
    animationId = requestAnimationFrame(draw);

    window.addEventListener("resize", debounce(resize, 160), { passive: true });
    window.addEventListener("beforeunload", () => cancelAnimationFrame(animationId), { once: true });
  }

  function addRafScrollHandler(callback) {
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        callback();
        ticking = false;
      });
    }, { passive: true });
  }

  function debounce(callback, delay) {
    let timer = 0;

    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => callback(...args), delay);
    };
  }
})();
