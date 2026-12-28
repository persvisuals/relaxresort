(() => {
  "use strict";
  const config = window.RELAX_CONFIG || {};
  const form = document.querySelector(".rr-contact-form");
  if (!form) return;
  const status = form.querySelector(".rr-contact-status");
  const submit = form.querySelector('[type="submit"]');
  // Replace only verified placeholders; textContent prevents injected HTML.
  document.querySelectorAll(".rr-contact-item").forEach(item => {
    const label = item.querySelector(".rr-contact-item-label").textContent;
    const value = item.querySelector(".rr-contact-value");
    const replacement = {"Telefon":config.phone, "E-mail":config.email, "Adresa":config.address}[label];
    if (!replacement) return;
    value.textContent = replacement;
    if (label === "Telefon" || label === "E-mail") {
      const link = document.createElement("a");
      link.className = value.className;
      link.textContent = replacement;
      link.href = label === "Telefon" ? "tel:" + String(replacement).replace(/[^+0-9]/g, "") : "mailto:" + replacement;
      value.replaceWith(link);
    }
  });
  if (config.mapsUrl && config.address) {
    try {
      const url = new URL(config.mapsUrl);
      if (url.protocol !== "https:") throw new Error("Expected HTTPS URL");
      const map = document.querySelector(".rr-map-placeholder");
      const box = map.querySelector(".rr-map-label");
      map.removeAttribute("role");
      map.removeAttribute("aria-label");
      box.querySelector("span:last-child").textContent = config.address + " · Ilustrativni prikaz";
      const link = document.createElement("a");
      link.className = "rr-map-link";
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Otvori uputstva za dolazak →";
      box.appendChild(link);
      document.querySelector(".rr-location-head p").textContent = "Isplanirajte dolazak uz uputstva za navigaciju.";
    } catch (_) { /* Leave the clearly labelled placeholder. */ }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity() || submit.disabled) return;
    status.hidden = false;
    if (!config.contactEndpoint) {
      status.textContent = "Forma je još u pripremi. Podaci nisu poslati.";
      return;
    }
    let endpoint;
    try {
      endpoint = new URL(config.contactEndpoint, window.location.href);
      if (endpoint.protocol !== "https:") throw new Error("Expected HTTPS URL");
    } catch (_) {
      status.textContent = "Servis za slanje nije pravilno podešen. Podaci nisu poslati.";
      return;
    }
    submit.disabled = true;
    form.setAttribute("aria-busy", "true");
    status.textContent = "Slanje poruke…";
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 15000);
    try {
      const response = await fetch(endpoint.href, {
        method: "POST", body: new FormData(form), signal: abort.signal,
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Kontakt forma nije prihvaćena");
      status.textContent = "Hvala vam! Poruka je poslata.";
      form.reset();
    } catch (_) {
      status.textContent = "Nismo dobili potvrdu slanja. Proverite vezu i pokušajte ponovo.";
    } finally {
      clearTimeout(timeout);
      submit.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
  submit.disabled = false;
})();
