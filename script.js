function dark() {
  document.body.classList.toggle("dark-mode");
}

document.addEventListener("DOMContentLoaded", () => {
  const mobileMenuToggle = document.getElementById("mobileMenuToggle");
  const navMenu = document.getElementById("navMenu");
  const header = document.querySelector(".hdr");

  /* ---------- Menu mobile ---------- */
  if (mobileMenuToggle && navMenu) {
    const navLinks = navMenu.querySelectorAll("a");

    const closeMenu = () => {
      mobileMenuToggle.classList.remove("active");
      navMenu.classList.remove("active");
      mobileMenuToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    mobileMenuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("active");
      mobileMenuToggle.classList.toggle("active", isOpen);
      mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("active") &&
        !navMenu.contains(event.target) &&
        !mobileMenuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- StaticForms: redirectTo precisa ser URL absoluta ----------
     Resolve "obrigado.html" contra a URL atual, então funciona em
     qualquer domínio/subpasta sem precisar editar o HTML. */
  const redirectField = document.getElementById("redirectTo");
  if (redirectField && window.location.protocol.startsWith("http")) {
    redirectField.value = new URL("obrigado.html", window.location.href).href;
  }

  /* ---------- Sombra do header ao rolar ---------- */
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 80}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Destaque da seção ativa ----------
     Baseado na posição de scroll, e não em intersectionRatio:
     o ratio é relativo à altura da própria seção, então seções mais
     altas que a viewport nunca atingiam o threshold e o destaque travava. */
  const sections = [...document.querySelectorAll("[id^='pg_']")];
  const navAnchors = navMenu ? [...navMenu.querySelectorAll("a[href^='#']")] : [];

  if (sections.length && navAnchors.length) {
    const setActive = (id) => {
      navAnchors.forEach((anchor) =>
        anchor.classList.toggle("active", anchor.getAttribute("href") === `#${id}`)
      );
    };

    // Offsets medidos uma vez: o handler de scroll não lê layout.
    let offsets = [];
    const measure = () => {
      const gap = (header ? header.offsetHeight : 72) + 24;
      offsets = sections.map((s) => ({ id: s.id, top: s.offsetTop - gap }));
    };

    const updateActive = () => {
      const y = window.scrollY;

      let current = null;
      for (const entry of offsets) {
        if (entry.top <= y) current = entry;
      }

      // No fim da página, a última seção é sempre a ativa
      const atBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = offsets[offsets.length - 1];

      setActive(current ? current.id : "");
    };

    const refresh = () => {
      measure();
      updateActive();
    };

    refresh();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", refresh);
    window.addEventListener("load", refresh); // fontes/imagens mudam as alturas
  }
});