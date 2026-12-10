/* Olle Astré - portfolio interactions.
   Ooptional: the site works without JS. */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------------------------------------------------------------------
     Projects dropdown
     --------------------------------------------------------------------- */

  var toggles = document.querySelectorAll("[data-dropdown-toggle]");

  toggles.forEach(function (toggle) {
    var menu = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!menu) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      menu.setAttribute("data-open", String(open));
    }

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("click", function (event) {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.blur();
      }
    });

    menu.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.focus();
      }
    });
  });

  /* ---------------------------------------------------------------------
     Mobile menu
     --------------------------------------------------------------------- */

  var menuButton = document.querySelector("[data-menu-toggle]");
  var mobileMenu = document.getElementById("mobile-menu");

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", function () {
      var open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        menuButton.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
        menuButton.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveals
     --------------------------------------------------------------------- */

  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );

      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-in");
      });
    }
  }

  /* ---------------------------------------------------------------------
     Print
     --------------------------------------------------------------------- */

  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("[data-reveal]").forEach(function (item) {
      item.classList.add("is-in");
    });
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      img.loading = "eager";
    });
  });

  /* ---------------------------------------------------------------------
     Lightbox for figures
     --------------------------------------------------------------------- */

  var dialog = document.getElementById("lightbox");
  var dialogImage = dialog ? dialog.querySelector("img") : null;

  if (dialog && dialogImage && typeof dialog.showModal === "function") {
    function openLightbox(image) {
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt || "";
      dialogImage.style.width = "";
      dialogImage.classList.toggle(
        "lightbox__img--ink",
        !!image.closest(".plate--ink")
      );

      // Small figures get a gentle 2x enlargement; large ones fit the viewport.
      if (image.naturalWidth && image.naturalHeight) {
        var scale = Math.min(
          (window.innerWidth * 0.92) / image.naturalWidth,
          (window.innerHeight * 0.86) / image.naturalHeight,
          2
        );
        dialogImage.style.width = Math.round(image.naturalWidth * scale) + "px";
      }

      dialog.showModal();
      document.body.classList.add("no-scroll");
    }

    document.querySelectorAll(".plate img").forEach(function (image) {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute(
        "aria-label",
        "View larger" + (image.alt ? ": " + image.alt : "")
      );

      image.addEventListener("click", function () {
        openLightbox(image);
      });

      image.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(image);
        }
      });
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", function () {
      document.body.classList.remove("no-scroll");
      dialogImage.removeAttribute("src");
      dialogImage.style.width = "";
      dialogImage.classList.remove("lightbox__img--ink");
    });
  }
})();
