/* ============================================================
   VIDANOVA — script.js
   Carrossel, cursor, hero reveal, parallax, stagger, agendamento
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;

  /* ---------- 1. Carrossel de Fundo (Hero) ---------- */
  const slides = document.querySelectorAll(".hero__slide");
  if (slides.length > 0 && !reduceMotion) {
    let currentSlide = 0;
    setInterval(() => {
      slides[currentSlide].classList.remove("is-active");
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add("is-active");
    }, 5000);
  }

  /* ---------- 2. Cursor customizado ---------- */
  const cursor = document.getElementById("cursor");
  if (cursor && !isCoarse && !reduceMotion) {
    let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    let tx = cx, ty = cy;

    function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.left = cx + "px";
      cursor.style.top = cy + "px";
      requestAnimationFrame(loop);
    }
    loop();

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });

    document.querySelectorAll("a, button, .btn").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------- 3. Header / progresso / toTop ---------- */
  const header = document.getElementById("header");
  const progress = document.getElementById("progress");
  const toTop = document.getElementById("toTop");

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle("is-scrolled", y > 20);
    toTop.classList.toggle("is-visible", y > 620);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    setActiveLink(y);
  }

  /* ---------- 4. Menu mobile ---------- */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = open ? "hidden" : "";
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  /* ---------- 5. Link ativo ---------- */
  const links = Array.from(nav.querySelectorAll(".nav__link"));
  const sections = links
    .map((l) => {
      const id = l.getAttribute("href");
      return id && id.length > 1 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveLink(y) {
    const pos = y + 140;
    let current = sections[0];
    sections.forEach((s) => {
      if (s.offsetTop <= pos) current = s;
    });
    if (!current) return;
    links.forEach((l) => {
      l.classList.toggle("is-active", l.getAttribute("href") === "#" + current.id);
    });
  }

  /* ---------- 6. Hero ready + reveal line ---------- */
  const hero = document.querySelector(".hero");
  if (hero) {
    requestAnimationFrame(() => {
      setTimeout(() => hero.classList.add("is-ready"), 80);
    });
  }

  /* ---------- 7. Reveal com stagger ---------- */
  const staggerGroups = [
    ".specs .spec",
    ".team .doc",
    ".quotes .quote",
    ".about__list .about__item"
  ];
  staggerGroups.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.style.setProperty("--i", i);
    });
  });

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- 8. Contador dos stats ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix || "";
          const dur = 1400;
          let start = null;
          function step(ts) {
            if (!start) start = ts;
            const p = Math.min((ts - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 4);
            const value = Math.round(target * eased);
            el.textContent = value + suffix;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          co.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- 9. Parallax suave no hero ---------- */
  if (!reduceMotion && !isCoarse) {
    const heroCopy = document.querySelector(".hero__copy");
    const heroStats = document.querySelector(".hero__stats");
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (y > 700) return;
      if (heroCopy) heroCopy.style.transform = `translateY(${y * 0.06}px)`;
      if (heroStats) heroStats.style.transform = `translateY(${y * 0.03}px)`;
    }, { passive: true });
  }

  /* ---------- 10. Magnetic buttons ---------- */
  if (!reduceMotion && !isCoarse) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${mx * 0.18}px, ${my * 0.25}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- 11. Agendamento ---------- */
  const PROS = {
    "Clínica Geral": ["Dr. Ricardo Almeida"],
    "Cardiologia": ["Dra. Helena Marques"],
    "Dermatologia": ["Dra. Beatriz Nunes"],
    "Pediatria": ["Dra. Camila Ferraz"],
    "Neurologia": ["Dr. Marcelo Vieira"],
    "Ortopedia": ["Dr. André Lopes"],
    "Ginecologia": ["Dra. Luiza Prado"],
    "Oftalmologia": [],
    "Pneumologia": [],
    "Endocrinologia": [],
    "Odontologia": ["Dr. Thiago Ramos"],
    "Estética Avançada": []
  };

  const HORARIOS = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30"
  ];

  const form = document.getElementById("bookingForm");
  const success = document.getElementById("success");
  const successText = document.getElementById("successText");
  const formError = document.getElementById("formError");
  const especialidade = document.getElementById("especialidade");
  const profissional = document.getElementById("profissional");
  const dataInput = document.getElementById("data");
  const horario = document.getElementById("horario");

  const today = new Date();
  const iso = (d) =>
    d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
  dataInput.min = iso(today);

  HORARIOS.forEach((h) => {
    const opt = document.createElement("option");
    opt.value = h;
    opt.textContent = h;
    horario.appendChild(opt);
  });

  especialidade.addEventListener("change", () => {
    const lista = PROS[especialidade.value] || [];
    profissional.innerHTML = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = especialidade.value
      ? (lista.length ? "Selecione…" : "Primeiro horário disponível")
      : "Escolha a especialidade primeiro";
    profissional.appendChild(first);
    lista.forEach((nome) => {
      const opt = document.createElement("option");
      opt.value = nome;
      opt.textContent = nome;
      profissional.appendChild(opt);
    });
  });

  dataInput.addEventListener("change", () => {
    if (!dataInput.value) return;
    const [y, m, d] = dataInput.value.split("-").map(Number);
    if (new Date(y, m - 1, d).getDay() === 0) {
      showError("Aos domingos atendemos apenas o plantão de urgência. Escolha outra data.");
      dataInput.value = "";
    } else {
      hideError();
    }
  });

  function showError(msg) {
    formError.textContent = msg;
    formError.hidden = false;
  }
  function hideError() {
    formError.hidden = true;
    formError.textContent = "";
  }

  function fmtDate(value) {
    if (!value) return "";
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("pt-BR", {
      weekday: "long", day: "2-digit", month: "long"
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hideError();

    const nome = document.getElementById("nome").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const email = document.getElementById("email").value.trim();
    const obs = document.getElementById("observacoes").value.trim();

    if (nome.length < 3) return showError("Informe seu nome completo.");
    if (telefone.replace(/\D/g, "").length < 10) return showError("Informe um telefone com DDD.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showError("Informe um e-mail válido.");
    if (!especialidade.value) return showError("Escolha a especialidade desejada.");
    if (!dataInput.value) return showError("Escolha a data da consulta.");
    if (!horario.value) return showError("Escolha o horário desejado.");

    const profissionalNome = profissional.value || "Primeiro horário disponível";
    const protocolo = "VN-" + String(Date.now()).slice(-6);

    try {
      const pedidos = JSON.parse(localStorage.getItem("vidanova_pedidos") || "[]");
      pedidos.push({
        protocolo, nome, telefone, email,
        especialidade: especialidade.value,
        profissional: profissionalNome,
        data: dataInput.value,
        horario: horario.value,
        observacoes: obs,
        criado_em: new Date().toISOString()
      });
      localStorage.setItem("vidanova_pedidos", JSON.stringify(pedidos.slice(-50)));
    } catch (e) { /* modo privado */ }

    const mensagem =
      "Olá! Gostaria de agendar uma consulta na VidaNova.\n\n" +
      "Protocolo: " + protocolo + "\n" +
      "Nome: " + nome + "\n" +
      "Telefone: " + telefone + "\n" +
      "E-mail: " + email + "\n" +
      "Especialidade: " + especialidade.value + "\n" +
      "Profissional: " + profissionalNome + "\n" +
      "Data: " + fmtDate(dataInput.value) + "\n" +
      "Horário: " + horario.value +
      (obs ? "\nObservações: " + obs : "");

    window.open("https://wa.me/5532998124400?text=" + encodeURIComponent(mensagem), "_blank", "noopener");

    successText.innerHTML =
      "Protocolo <b>" + protocolo + "</b> · " + especialidade.value + " com " +
      profissionalNome + ", em <b>" + fmtDate(dataInput.value) + "</b> às <b>" + horario.value +
      "</b>. A recepção confirma o horário pelo WhatsApp " + telefone + ".";

    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.getElementById("newBooking").addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    success.hidden = true;
    profissional.innerHTML = '<option value="">Escolha a especialidade primeiro</option>';
    hideError();
  });

  /* ---------- 12. Ano ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- 13. Listeners ---------- */
  window.addEventListener("scroll", onScroll, { passive: true });
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  onScroll();
})();