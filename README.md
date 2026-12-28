# RELAX RESORT INN — website v1.0

Završen statički front-end za demonstraciju i pripremu objave. Pet međusobno povezanih stranica, responsive raspored, lokalne fotografije, lokalni Manrope fontovi i animacije bez dodatnih biblioteka. Nema npm instalacije, build procesa, baze, analitike ni automatskog slanja podataka. Sve putanje su relativne.

## 1. Lokalni pregled

Raspakujte ZIP tako da index.html i assets/ budu u istom direktorijumu. Otvorite index.html u pregledaču. Neki pregledači ograničavaju lokalne fontove na file:// adresama; zato je pouzdaniji lokalni HTTP pregled. Možete pokrenuti sledeću komandu unutar raspakovanog direktorijuma (ako je instaliran Python 3):

```sh
python -m http.server 8000
```

U pregledaču otvorite http://localhost:8000/. Za zaustavljanje servera pritisnite Ctrl+C.

## 2. Upload na GitHub

1. Napravite nov repozitorijum, na primer relax-resort-inn.
2. Izaberite Add file → Upload files.
3. Otpremite **raspakovan sadržaj ZIP-a**, NE sam ZIP. index.html mora biti na vrhu repozitorijuma, zajedno sa assets/ i drugim HTML stranicama. Zadržite .nojekyll ako je vidljiv u upravljaču fajlovima.
4. Commit na main granu.

Možete koristiti i GitHub Desktop ili Git CLI. Nema zavisnosti koje treba instalirati.

## 3. Deployment

### Opcija A — demonstracioni pregled na GitHub Pages

U repozitorijumu otvorite Settings → Pages. Izaberite Deploy from a branch, main i /(root), pa Save. Kada se deployment završi, GitHub će prikazati adresu sajta u Pages podešavanjima.

GitHub Pages nije namenjen besplatnom hostovanju sajta koji posluje komercijalno ili omogućava komercijalne transakcije. Pre korišćenja za resort proverite ograničenja:
https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

Uputstvo za izbor izvora:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

### Opcija B — produkcijski statički hosting sa GitHub repozitorijuma

Za javni poslovni sajt izaberite hosting i plan koji dozvoljavaju komercijalnu upotrebu. Na primer, Cloudflare Pages može da uveze GitHub repozitorijum i objavi statičke fajlove. U Workers & Pages izaberite Pages, import postojećeg Git repozitorijuma, odgovarajući repozitorijum i sledeća build podešavanja:
- Production branch: main
- Framework preset: None
- Root directory: repozitorijum (ostavite prazno)
- Build command: exit 0
- Build output directory: . (root u kome je index.html)

Dokumentacija:
https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

Proverite aktuelne uslove izabranog hosting plana i povežite sopstveni domen kada ga imate. Nema serverskog koda u ovom paketu; samom objavom ne aktivirate booking ili slanje poruka.

## 4. Sadržaj i podešavanja

| Fajl | Sadržaj |
|---|---|
| index.html | Početna / landing page |
| boravak.html | Četiri kućice istog tipa, terasa i galerija |
| wellness.html | Wellness atmosfera, bez neodobrenih konkretnih sadržaja |
| camper-park.html | Camper park, privremeni predlog sadržaja |
| kontakt.html | Kontakt, forma i mesto za mapu |
| assets/style.css | Dizajn, responsive raspored, animacije |
| assets/site.js | Navigacija, animacije, date picker i pregled termina |
| assets/contact.js | Kontakt podaci sa konfiguracije i validacija forme |
| assets/config.js | Javna konfiguracija, za naknadni unos potvrđenih podataka |
| assets/*.webp | Fotografije, originalne i 960w optimizovane varijante |
| assets/fonts/ | Lokalni Manrope fontovi i licenca |

### Jedno mesto za podatke

Otvorite assets/config.js u editoru. Unesite samo proverene javne vrednosti:

- phone — stvarni javni broj telefona
- email — stvarna javna e-mail adresa
- address — tačna adresa
- mapsUrl — HTTPS link za navigaciju ka potvrđenoj lokaciji (klik vodi u servis za navigaciju; stilizovana mapa ostaje ilustrativna dok se ne ugradi stvarna mapa)
- bookingUrl — stvarni HTTPS booking servis; mora da prihvata arrival, departure, guests i opciono interest kao query parametre, ili prilagodite assets/site.js njegovom API-ju
- contactEndpoint — javni HTTPS endpoint koji prima POST FormData (name, email, phone, subject, message), vraća uspešan HTTP status isključivo kada je poruka prihvaćena i dozvoljava CORS sa stvarnog domena

Nikada ne unosite tajne ključeve, lozinke ili privatne tokene u ove fajlove. Sve što je u statičkom repozitorijumu može biti javno.

**Trenutno su rezervacije i kontakt demonstracioni.** Ako konfiguracija nije popunjena, rezervacija prikazuje sažetak izbora, a kontakt forma po validaciji izričito kaže da podaci nisu poslati. Ne postoji obrada plaćanja, potvrda slobodnih termina ili server za primanje poruka. Broj gostiju je izbor upita, ne tvrdnja o potvrđenom kapacitetu.

### Pre objave za stvarne goste

- [ ] Potvrditi i uneti kontakt podatke, adresu i pravu mapu / navigaciju.
- [ ] Potvrditi sadržaje Camper parka i kapacitet kućica, pa ukloniti napomenu o privremenoj listi.
- [ ] Potvrditi da generisane konceptualne fotografije odgovaraju stvarnom objektu; zameniti ih stvarnim fotografijama ako ne odgovaraju i odobriti finalne vizuale/znak.
- [ ] Povezati ovlašćeni booking i kontakt servis. Testirati realno slanje, grešku, potvrdu i datume.
- [ ] Dodati politike privatnosti i relevantne uslove korišćenja, uzimajući u obzir stvarne tokove podataka i servis rezervacija.
- [ ] Nakon potvrde domena dopuniti canonical URL-ove, apsolutne Open Graph fotografije i sitemap po potrebi.
- [ ] Pregledati finalne stranice na realnim uređajima (Chrome, Safari, Firefox), naročito native datum i mobilni meni.

## 5. Responsive / motion

Desktop navigacija je horizontalna i prelazi u kompaktnu staklenu navigaciju pri skrolovanju. Tablet i telefon koriste meni sa otvaranjem/zatvaranjem, Escape tasterom i zatvaranjem van menija. Dvokolonske sekcije prelaze u jednu kolonu na manjim ekranima. Booking bar prelazi u dve kolone i pune redove na telefonu. Fotografije koriste srcset i lazy loading ispod hero sekcije. Hero i oba lokalna fonta su prioritetno učitani.

Animacije su izrađene u CSS-u i JavaScript-u: cinematic hero, staggered ulaz naslova i CTA, editorial scroll reveal, mikrointerakcije hover/press, otvaranje mobilnog menija i modalnog dijaloga, opcioni page crossfade u pregledačima sa View Transitions podrškom. Ako korisnik uključi Reduce Motion, animacije i glatki skrol su isključeni. Sadržaj je čitljiv i bez motion JavaScript-a.

## 6. Provere izvršene u razvojnom okruženju

- Validacija međusobnih linkova, svih lokalnih referenci, ID-jeva i aria-controls/aria-labelledby.
- Provera stvarnih dimenzija svih srcset kandidata i postojanja lokalnih fontova.
- Node syntax check za sve JavaScript fajlove.
- HTTP smoke test iz repo poddirektorijuma: svih 50 fajlova vraća status 200 i identične bajtove. ZIP je raspakovan logički i proverena je ispravnost svih unosa.
- Simulirani testovi logike mobilnog menija, Escape/resize, sticky header statusa, podešavanja minimalnog datuma, izbora gostiju, modalnog pregleda rezervacije, konfigurisanog booking linka i demo/validacija/uspeh/greška kontakt forme. Testirani su sa lažnim odgovorom servisa, bez slanja stvarnih podataka.
- Dodatno je izvršen stvarni WebKit browser pregled svih pet stranica na širinama 1920, 1440, 1024, 768, 390 i 320 px (30 kombinacija): kontrolisani su horizontalni overflow, učitavanje hero fotografije i oba lokalna fonta, mobilni meni i validacija demo formi. Nijedna od proverenih kombinacija nije imala detektovan horizontalni overflow. Izvršeni su i vizuelni pregledi stvarnih screenshotova. Ovo je test u desktop WebKit rendereru sa simuliranim dimenzijama, ne na fizičkim telefonima. Pre javne objave proveriti zasebno Chrome, Safari/iOS i Firefox, posebno native date picker i povezane servise.

Font: Manrope, SIL Open Font License (licenca u assets/fonts/OFL.txt).
