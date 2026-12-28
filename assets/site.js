(() => {
  "use strict";
  const root = document.getElementById("relax-home");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "true";
  root.classList.add("rr-ready");
  document.documentElement.classList.add("rr-js");
  const find = selector => root.querySelector(selector);
  const config = window.RELAX_CONFIG || {};
  const mobile = window.matchMedia("(max-width: 980px)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const header = find(".rr-header");
  const menu = find(".rr-menu-btn");
  const nav = find(".rr-nav");

  function setMenu(open, returnFocus = false) {
    if (!menu || !nav) return;
    const actual = mobile.matches && open;
    nav.classList.toggle("is-open", actual);
    menu.setAttribute("aria-expanded", String(actual));
    menu.setAttribute("aria-label", actual ? "Zatvori meni" : "Otvori meni");
    if (returnFocus) menu.focus();
  }
  if (menu && nav) {
    menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
    nav.querySelectorAll("a, button").forEach(item => item.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) setMenu(false, true);
    });
    document.addEventListener("click", event => {
      if (header && !header.contains(event.target)) setMenu(false);
    });
    const close = () => setMenu(false);
    if (mobile.addEventListener) mobile.addEventListener("change", close);
    else if (mobile.addListener) mobile.addListener(close);
    setMenu(false);
  }

  // Fixed glass navigation after the hero's opening edge. One scroll update per frame.
  let scrollQueued = false;
  const updateHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 42);
    scrollQueued = false;
  };
  const syncHeaderClearance = () => {
    if (!header) return;
    const clearance = Math.ceil(header.getBoundingClientRect().height) + 14;
    root.style.setProperty("--rr-header-clearance", clearance + "px");
  };
  updateHeader();
  syncHeaderClearance();
  window.addEventListener("resize", syncHeaderClearance, { passive:true });
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(syncHeaderClearance).observe(header);
  }
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });
  window.addEventListener("pageshow", () => {
    updateHeader();
    syncHeaderClearance();
    setMenu(false);
  });

  // Editorial entrance animations. The DOM is visible by default, so even
  // if JS, IntersectionObserver or motion is disabled, all content remains usable.
  if (!reduced.matches && "IntersectionObserver" in window) {
    // Only the image inside a fixed photo frame may animate. Text, the form,
    // map, navigation, and CTA positions are never changed by scroll reveals.
    const selectors = [
      ".rr-feature-photo", ".rr-gallery-image", ".rr-well-water",
      ".rr-well-detail-photo", ".rr-camper-morning",
      ".rr-camper-detail-photo", ".rr-camper-lifestyle"
    ];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        observer.unobserve(element);
        if (reduced.matches || element.contains(document.activeElement)) return;
        element.classList.add("rr-revealing");
        const clear = () => element.classList.remove("rr-revealing");
        element.addEventListener("animationend", clear, { once: true });
        element.addEventListener("animationcancel", clear, { once: true });
        element.addEventListener("focusin", clear, { once: true });
        window.setTimeout(clear, 1500); // Fail-safe for navigation / cancelled animation.
      });
    }, { threshold: 0.035, rootMargin: "0px 0px -6% 0px" });
    root.querySelectorAll(selectors.join(",")).forEach(element => {
      // Do not hide an element that is already above the fold or focus target.
      if (element.getBoundingClientRect().top > window.innerHeight * .88) observer.observe(element);
    });
    if (reduced.addEventListener) reduced.addEventListener("change", event => {
      if (event.matches) {
        observer.disconnect();
        root.querySelectorAll(".rr-revealing").forEach(el => el.classList.remove("rr-revealing"));
      }
    });
  }

  const form = find(".rr-book");
  if (!form) return; // Contact has its own form and still uses the shared navigation/motion.
  const arrival = form.elements.arrival;
  const departure = form.elements.departure;
  const guests = form.elements.guests;
  const submit = form.querySelector('[type="submit"]');
  const modal = find(".rr-modal");
  const modalSummary = find(".rr-modal-summary");
  const pageInterest = { boravak: "Boravak", wellness: "Wellness", camper: "Camper park" }[root.dataset.page] || "";
  let interest = pageInterest;
  let lastFocus = null;
  const iso = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
  const pretty = value => value ? new Date(value+"T12:00:00").toLocaleDateString("sr-Latn-RS", {day:"numeric",month:"long",year:"numeric"}) : "Izaberite datum";
  function nextDay(value) {
    const date = new Date(value + "T12:00:00");
    date.setDate(date.getDate()+1);
    return iso(date);
  }
  function refresh() {
    if (arrival.min !== iso(new Date())) arrival.min = iso(new Date());
    departure.min = nextDay(arrival.value || arrival.min);
    if (departure.value && departure.value < departure.min) departure.value = "";
    departure.setCustomValidity("");
    find("#rr-arrival-display").textContent = pretty(arrival.value);
    find("#rr-departure-display").textContent = pretty(departure.value);
    find("#rr-guests-display").textContent = guests.options[guests.selectedIndex].text;
  }
  arrival.min = iso(new Date());
  departure.min = nextDay(arrival.min);
  [arrival, departure, guests].forEach(control => control.addEventListener("change", refresh));
  window.addEventListener("pageshow", refresh);
  // Explicit native date picker on browsers that expose showPicker; native
  // inputs remain keyboard/touch accessible without the enhancement.
  [arrival, departure].forEach(control => {
    control.addEventListener("click", () => {
      if (typeof control.showPicker === "function") {
        try { control.showPicker(); } catch (_) { /* Native browser fallback. */ }
      }
    });
  });
  refresh();

  root.querySelectorAll(".rr-scroll, .rr-reserve").forEach(link => link.addEventListener("click", event => {
    interest = link.dataset.interest || pageInterest;
    setMenu(false);
    const booking = find("#rr-booking");
    if (!booking) return;
    event.preventDefault();
    booking.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
    arrival.focus({ preventScroll: true });
  }));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const today = iso(new Date());
    arrival.min = today;
    departure.min = nextDay(arrival.value || today);
    departure.setCustomValidity(departure.value && departure.value < departure.min ? "Datum odlaska mora biti nakon datuma dolaska." : "");
    if (!form.reportValidity()) return;
    if (config.bookingUrl) {
      try {
        const url = new URL(config.bookingUrl, window.location.href);
        if (url.protocol !== "https:") throw new Error("Expected HTTPS URL");
        url.searchParams.set("arrival", arrival.value);
        url.searchParams.set("departure", departure.value);
        url.searchParams.set("guests", guests.value);
        if (interest) url.searchParams.set("interest", interest);
        window.location.assign(url.href);
        return;
      } catch (_) { /* Fall back to a truthful preview instead of losing the form. */ }
    }
    modalSummary.textContent = "";
    const details = [
      ...(interest ? ["Interesovanje: " + interest] : []),
      "Dolazak: " + pretty(arrival.value),
      "Odlazak: " + pretty(departure.value),
      "Gosti: " + guests.options[guests.selectedIndex].text
    ];
    details.forEach(line => {
      const row = document.createElement("div");
      row.textContent = line;
      modalSummary.appendChild(row);
    });
    lastFocus = document.activeElement;
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  });
  function closeModal() {
    if (typeof modal.close === "function") modal.close();
    else {
      modal.removeAttribute("open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
    }
  }
  find(".rr-close").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  modal.addEventListener("close", () => {
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  });
  submit.disabled = false;
})();
