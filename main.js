// Net i Sec · Lavandería autoservicio · Albal
// Interacciones: cabecera, menú, selector de carga, estado de apertura,
// formulario de aviso por WhatsApp y animaciones de entrada.

const WA_BASE = "https://wa.me/34620712513";

/* ---------- Cabecera y menú ---------- */
const header = document.querySelector(".top");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
if (menuBtn && nav) {
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    menuBtn.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("is-open") && !e.target.closest(".top")) setMenu(false);
  });
}

/* ---------- Selector de carga ---------- */
const CARGAS = {
  "9": { precio: 4, nombre: "Lavadora de 9 kg", ideal: "Para la colada de cada semana: ropa del día a día y toallas." },
  "14": { precio: 5, nombre: "Lavadora de 14 kg", ideal: "Para ropa de cama, toallas y la colada de dos personas." },
  "19": { precio: 6, nombre: "Lavadora de 19 kg", ideal: "Para edredones, mantas, colchas y cortinas." }
};
const drum = document.getElementById("drum");
const precioEl = document.getElementById("maq-precio");
const nombreEl = document.getElementById("maq-nombre");
const idealEl = document.getElementById("maq-ideal");
const cargaBtns = [...document.querySelectorAll(".carga")];

if (drum && precioEl && nombreEl && idealEl && cargaBtns.length) {
  const select = (key) => {
    const data = CARGAS[key];
    if (!data) return;
    cargaBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.carga === key)));
    drum.dataset.carga = key;
    precioEl.textContent = String(data.precio);
    nombreEl.textContent = data.nombre;
    idealEl.textContent = data.ideal;
    const price = precioEl.parentElement;
    price.classList.remove("is-pop");
    void price.offsetWidth;
    price.classList.add("is-pop");
  };
  cargaBtns.forEach((b) => b.addEventListener("click", () => select(b.dataset.carga)));
}

/* ---------- Horario: estado en directo (hora de Madrid) ---------- */
// Minutos desde medianoche. Índice = día de la semana (0 = domingo).
const OPEN = 9 * 60;
const CLOSE = 22 * 60;
const SCHEDULE = { 0: [OPEN, CLOSE], 1: [OPEN, CLOSE], 2: [OPEN, CLOSE], 3: [OPEN, CLOSE], 4: [OPEN, CLOSE], 5: [OPEN, CLOSE], 6: [OPEN, CLOSE] };
const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function madridNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { day: WEEKDAY_INDEX[get("weekday")], minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}
const fmt = (mins) => String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");

function statusAt(now) {
  const [open, close] = SCHEDULE[now.day];
  if (now.minutes < open) return { open: false, text: `Cerrado · abre hoy a las ${fmt(open)}` };
  if (now.minutes < close) return { open: true, text: `Abierto ahora · cierra a las ${fmt(close)}` };
  // Abrimos todos los días: si ya hemos cerrado, la próxima apertura es mañana.
  return { open: false, text: `Cerrado · abre mañana a las ${fmt(open)}` };
}

const hoursNow = document.getElementById("hours-now");
const hoursText = document.getElementById("hours-text");
const dayRows = [...document.querySelectorAll(".hours__table tr[data-day]")];

function paintStatus() {
  if (!hoursNow || !hoursText) return;
  const now = madridNow();
  const status = statusAt(now);
  hoursNow.classList.toggle("is-open", status.open);
  hoursText.textContent = status.text;
  dayRows.forEach((tr) => tr.classList.toggle("is-today", Number(tr.dataset.day) === now.day));
}
paintStatus();
setInterval(paintStatus, 60000);

/* ---------- Formulario de aviso → WhatsApp ---------- */
const form = document.getElementById("aviso-form");
if (form) {
  const nameInput = form.querySelector("#f-nombre");
  const msgInput = form.querySelector("#f-mensaje");
  const errorBox = document.getElementById("aviso-error");

  const clearInvalid = () => {
    nameInput.removeAttribute("aria-invalid");
    errorBox.hidden = true;
  };
  nameInput.addEventListener("input", clearInvalid);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      errorBox.textContent = "Escribe tu nombre para preparar el mensaje.";
      errorBox.hidden = false;
      nameInput.setAttribute("aria-invalid", "true");
      nameInput.focus();
      return;
    }
    clearInvalid();
    const extra = msgInput.value.trim();
    let text = `Hola, soy ${name}. Escribo desde la web de Net i Sec.`;
    text += extra ? ` Quería preguntar: ${extra}` : " Quería hacer una pregunta sobre la lavandería.";
    const url = `${WA_BASE}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, "_blank", "noopener");
    if (!win) window.location.href = url;
  });
}

/* ---------- Animaciones de entrada ---------- */
const revealEls = [...document.querySelectorAll("[data-reveal]")];
if (revealEls.length) {
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }
}

/* ---------- Año del pie ---------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
