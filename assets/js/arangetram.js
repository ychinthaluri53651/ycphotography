/* ==========================================================================
   YC Photography — arangetram page behaviour
   Vanilla JS, no dependencies. Without it the page still reads, every photo
   opens as an image, and the phone number works.
   ========================================================================== */
(function () {
  "use strict";

  // Never run inside another site's frame (clickjacking), as on the main site.
  if (window.top !== window.self) {
    try { window.top.location.replace(window.location.href); }
    catch (e) { document.documentElement.style.display = "none"; }
    return;
  }

  // Put together here so address-harvesting bots reading the page find nothing.
  var mail = ["yoganandaatreya", "gmail.com"].join("@");

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------- photos fade in when loaded */
  function softLoad() {
    $$(".shot img, .hero__photo img").forEach(function (img) {
      var done = function () { img.classList.add("is-loaded"); };
      if (img.complete && img.naturalWidth) done();
      else {
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }
    });
  }

  /* ------------------------------------------ sections rise in on arrival */
  function reveal() {
    var items = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* --------------------------------------------------------------- viewer */
  // Each photo is a link to its largest copy; with this script it opens in a
  // full-screen viewer instead (keyboard arrows, swipe, Esc to close).
  function viewer() {
    var dialog = $("[data-lightbox]");
    var shots = $$(".shot");
    if (!dialog || !shots.length || typeof dialog.showModal !== "function") return;

    var img = $(".lb__img", dialog);
    var cap = $(".lb__cap", dialog);
    var count = $(".lb__count", dialog);
    var index = 0;
    var opener = null;

    function show(n) {
      index = (n + shots.length) % shots.length;
      var thumb = $("img", shots[index]);
      img.removeAttribute("srcset");
      img.src = thumb.currentSrc || thumb.src;          // already loaded: no blank frame
      img.srcset = thumb.getAttribute("srcset");
      img.sizes = "100vw";
      img.alt = thumb.alt;
      cap.textContent = thumb.alt;
      count.textContent = (index + 1) + " / " + shots.length;
    }

    shots.forEach(function (shot, n) {
      shot.addEventListener("click", function (e) {
        e.preventDefault();
        opener = shot;
        show(n);
        dialog.showModal();
      });
    });

    $(".lb__prev", dialog).addEventListener("click", function () { show(index - 1); });
    $(".lb__next", dialog).addEventListener("click", function () { show(index + 1); });
    $(".lb__close", dialog).addEventListener("click", function () { dialog.close(); });

    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    });

    // a click on the dark space around the photo closes the viewer
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog || e.target.classList.contains("lb__figure")) dialog.close();
    });

    dialog.addEventListener("close", function () {
      if (opener) opener.focus();
    });

    var startX = null;
    dialog.addEventListener("touchstart", function (e) {
      startX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    dialog.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  }

  /* --------------------------------------------------------- enquiry form */
  // Sent through FormSubmit to the same inbox as the main contact form.
  function enquiry() {
    var form = $("[data-enquiry-form]");
    if (!form) return;
    form.setAttribute("action", "https://formsubmit.co/" + mail);

    var site = location.origin + location.pathname.replace(/arangetram\/(index\.html)?$/, "");
    var hidden = {
      _subject: "Arangetram enquiry from the website",
      _template: "table",
      _captcha: "false",
      _next: site + "thanks.html"
    };
    Object.keys(hidden).forEach(function (name) {
      if (form.querySelector('[name="' + name + '"]')) return;
      var input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = hidden[name];
      form.appendChild(input);
    });

    form.addEventListener("submit", function (e) {
      // anything in the hidden field means a bot filled the form in
      if (form.querySelector('input[name="_honey"]').value) e.preventDefault();
    });
  }

  /* ------------------------------------------------------- photo guarding */
  // The same deterrents as the main site: no right-click or drag-to-save on
  // photographs, and the save and print shortcuts do nothing.
  function guard() {
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && "sp".indexOf(e.key.toLowerCase()) !== -1) e.preventDefault();
    });
    document.addEventListener("contextmenu", function (e) {
      if (e.target.closest("img, .shot, .lb__figure")) e.preventDefault();
    });
    document.addEventListener("dragstart", function (e) {
      if (e.target.tagName === "IMG") e.preventDefault();
    });
  }

  function year() {
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  softLoad();
  reveal();
  viewer();
  enquiry();
  guard();
  year();
})();
