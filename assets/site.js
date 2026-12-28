
(() => {
  // Zamenite praznu vrednost URL-om vašeg booking sistema, npr. https://.../booking
  const BOOKING_URL = "";
  const root = document.getElementById("relax-home");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = s => root.querySelector(s);
  const form = find(".rr-book");
  const arrival = form.elements.arrival;
  const departure = form.elements.departure;
  const guests = form.elements.guests;
  const modal = find(".rr-modal");
  const pageInterest = {boravak:"Boravak",wellness:"Wellness"}[root.dataset.page] || "";
  let interest = pageInterest;
  const menu = find(".rr-menu-btn");
  const nav = find(".rr-nav");
  const iso = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  const pretty = value => value ? new Date(value+"T12:00:00").toLocaleDateString("sr-Latn-RS", {day:"numeric",month:"long",year:"numeric"}) : "Izaberite datum";
  const nextDay = value => { const d = new Date(value+"T12:00:00"); d.setDate(d.getDate()+1); return iso(d); };
  arrival.min = iso(new Date());
  departure.min = nextDay(arrival.min);
  function refresh(){
    find("#rr-arrival-display").textContent=pretty(arrival.value);
    find("#rr-departure-display").textContent=pretty(departure.value);
    find("#rr-guests-display").textContent=guests.options[guests.selectedIndex].text;
  }
  arrival.addEventListener("change", () => {
    departure.min = nextDay(arrival.value || arrival.min);
    if(departure.value && departure.value < departure.min) departure.value="";
    refresh();
  });
  departure.addEventListener("change",refresh);
  guests.addEventListener("change",refresh);
  menu.addEventListener("click",()=>{
    const opened=nav.classList.toggle("is-open");
    menu.setAttribute("aria-expanded",String(opened));
    menu.setAttribute("aria-label",opened?"Zatvori meni":"Otvori meni");
  });
  function closeMenu(){
    nav.classList.remove("is-open");
    menu.setAttribute("aria-expanded","false");
    menu.setAttribute("aria-label","Otvori meni");
  }
  root.querySelectorAll(".rr-nav a").forEach(link=>link.addEventListener("click",closeMenu));
  root.querySelectorAll(".rr-scroll, .rr-reserve").forEach(button=>button.addEventListener("click",()=>{
    interest=button.dataset.interest || pageInterest;
    closeMenu();
    find("#rr-booking").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
    arrival.focus({preventScroll:true});
  }));
  form.addEventListener("submit", event => {
    event.preventDefault();
    if(!form.reportValidity()) return;
    if(BOOKING_URL){
      const url = new URL(BOOKING_URL,window.location.href);
      url.searchParams.set("arrival",arrival.value);
      url.searchParams.set("departure",departure.value);
      url.searchParams.set("guests",guests.value);
      if(interest) url.searchParams.set("interest",interest);
      window.open(url.href,"_blank","noopener");
      return;
    }
    const summary=find(".rr-modal-summary");
    summary.textContent="";
    for(const line of [...(interest?["Interesovanje: "+interest]:[]),"Dolazak: "+pretty(arrival.value),"Odlazak: "+pretty(departure.value),"Gosti: "+guests.value]){
      const row=document.createElement("div");row.textContent=line;summary.appendChild(row);
    }
    modal.showModal();
  });
  find(".rr-close").addEventListener("click",()=>modal.close());
  modal.addEventListener("click", event=>{if(event.target===modal)modal.close();});
})();
