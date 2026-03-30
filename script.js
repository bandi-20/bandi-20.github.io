(function () {
  "use strict";

  var doc = document.documentElement;
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector(".nav-toggle");
  var themeToggle = document.querySelector(".theme-toggle");
  var navLinks = nav ? nav.querySelectorAll('a[href^="#"]') : [];

  var STORAGE_KEY = "intro-page-theme";
  var DESKTOP_MIN = 1024;

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      /* ignore */
    }
  }

  function applyTheme(theme) {
    if (theme === "light") {
      doc.setAttribute("data-theme", "light");
    } else {
      doc.removeAttribute("data-theme");
    }
    if (themeToggle) {
      var isLight = theme === "light";
      themeToggle.textContent = isLight ? "Dark" : "Light";
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "다크 테마로 전환" : "라이트 테마로 전환"
      );
      themeToggle.setAttribute("title", isLight ? "다크 모드" : "라이트 모드");
    }
  }

  function initTheme() {
    var stored = getStoredTheme();
    if (stored === "dark" || stored === "light") {
      applyTheme(stored === "light" ? "light" : "dark");
      return;
    }
    /* First visit: dark navy (portfolio-style default) */
    applyTheme("dark");
  }

  function toggleTheme() {
    var isLight = doc.getAttribute("data-theme") === "light";
    var next = isLight ? "dark" : "light";
    applyTheme(next);
    setStoredTheme(next);
  }

  function isDesktop() {
    return window.innerWidth >= DESKTOP_MIN;
  }

  function ensureNavOpenOnDesktop() {
    if (!nav) return;
    if (isDesktop()) {
      nav.classList.add("is-open");
      if (navToggle) {
        navToggle.setAttribute("aria-expanded", "true");
      }
    }
  }

  function closeMobileNav() {
    if (!nav || !navToggle || isDesktop()) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "섹션 메뉴 열기");
  }

  function openMobileNav() {
    if (!nav || !navToggle) return;
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "섹션 메뉴 닫기");
  }

  function toggleMobileNav() {
    if (!nav || !navToggle || isDesktop()) return;
    if (nav.classList.contains("is-open")) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  }

  initTheme();
  ensureNavOpenOnDesktop();

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", toggleMobileNav);
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      closeMobileNav();
    });
  });

  window.addEventListener(
    "resize",
    function () {
      if (!nav) return;
      if (isDesktop()) {
        nav.classList.add("is-open");
        if (navToggle) {
          navToggle.setAttribute("aria-expanded", "true");
        }
      } else {
        nav.classList.remove("is-open");
        if (navToggle) {
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.setAttribute("aria-label", "섹션 메뉴 열기");
        }
      }
    },
    { passive: true }
  );

  var sectionIds = ["motivation", "personality", "motto", "experience", "future"];
  var sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  function setActiveNav() {
    if (!navLinks.length) return;
    var offset = 120;
    var scrollY = window.scrollY + offset;
    var activeId = null;

    for (var i = sections.length - 1; i >= 0; i--) {
      var el = sections[i];
      if (el && el.offsetTop <= scrollY) {
        activeId = el.id;
        break;
      }
    }

    navLinks.forEach(function (a) {
      var href = a.getAttribute("href") || "";
      var id = href.replace("#", "");
      if (id === activeId) {
        a.classList.add("is-active");
      } else {
        a.classList.remove("is-active");
      }
    });
  }

  var scrollTicking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(function () {
          setActiveNav();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  setActiveNav();

  var revealEls = document.querySelectorAll(".reveal");
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
