/* =====================================================================
   VIEW — Everything that draws to the screen. No app logic here.
   ===================================================================== */

const View = {

  reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,

  els: {
    screens: {},
    menuItems: [],
    wipe: document.getElementById("wipe"),
    featGrid: document.getElementById("feat-grid"),
    repoGrid: document.getElementById("repo-grid"),
    repoStatus: document.getElementById("repo-status"),
    skillsBody: document.getElementById("skills-body"),
    aboutPaper: document.getElementById("about-paper"),
    clock: document.getElementById("clock"),
    detailModal: document.getElementById("detail-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalTag: document.getElementById("modal-tag"),
    modalMeta: document.getElementById("modal-meta"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.querySelector(".modal-close"),
    contactForm: document.getElementById("contact-form"),
    formStatus: document.getElementById("form-status"),
    cursor: document.getElementById("cursor")
  },

  init() {
    document.querySelectorAll(".screen").forEach(s => {
      this.els.screens[s.id.replace("screen-", "")] = s;
    });

    this.els.menuItems = [...document.querySelectorAll(".menu-item")];

    document.querySelectorAll("[data-ransom]").forEach(el => this.ransomize(el));

    this.startClock();
    this.startParallax();
    this.startCursor();
    document.body.classList.add("loaded");

    // Force show home screen immediately
    this.showInitialScreen();
  },

  // Deterministic pseudo-random hash
  hash(str) {
    let h = 9;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 387420489);
    return (h ^ h >>> 9) >>> 0;
  },

  /* ---------- Ransom-note lettering ---------- */
  ransomize(el) {
    const text = el.dataset.ransom || el.textContent;
    const firstLarge = el.dataset.firstLarge === "true";
    let customSizes = {};
    try {
      customSizes = el.dataset.customSizes ? JSON.parse(el.dataset.customSizes) : {};
    } catch {
      customSizes = {};
    }
    el.textContent = "";
    [...text].forEach((c, i) => {
      const span = document.createElement("span");
      span.className = "ch display";
      span.textContent = c;
      const h = this.hash(text + i);
      const rot = (h % 17) - 8;
      let scale = 0.86 + ((h >> 3) % 30) / 100;
      const dy = ((h >> 5) % 9) - 4;
      if (customSizes[i] !== undefined) {
        scale *= customSizes[i];
      }
      const t = `rotate(${rot}deg) scale(${scale}) translateY(${dy}px)`;
      span.style.setProperty("--t", t);
      span.style.transform = t;
      const variant = (h >> 7) % 8;

      // Force black bg / white text for specific letters:
      // JOHAN: "A" at index 3
      // PROYECTOS: "T" at index 6
      // CONTACTO: second "O" at index 7
      const forceBox = (text === "JOHAN" && i === 3) ||
                       (text === "PROYECTOS" && i === 6) ||
                       (text === "CONTACTO" && i === 7);

      if (forceBox) {
        span.classList.add("box");
      } else if (variant === 0) {
        span.classList.add("box");
      } else if (variant === 1) {
        span.classList.add("boxw");
      }
      if (firstLarge && i === 0) span.classList.add("first-large");
      el.appendChild(span);
    });
  },

  /* ---------- Screens & Menu ---------- */
  showScreen(name) {
    const s = this.els.screens;
    Object.values(s).forEach(sc => sc.classList.remove("active"));
    s[name].classList.add("active");
    s[name].scrollTop = 0;
    document.body.dataset.screen = name;
  },

  setMenuSelection(index) {
    this.els.menuItems.forEach((m, j) => m.classList.toggle("sel", j === index));
  },

  // Diagonal wipe
  wipe(swap, done) {
    if (this.reducedMotion) { swap(); done(); return; }
    const w = this.els.wipe;
    w.classList.remove("go"); void w.offsetWidth;
    w.classList.add("go");
    setTimeout(swap, 340);
    setTimeout(done, 720);
  },

  /* ---------- Sound ---------- */
  playSelect() {
    try {
      if (!this.els.sfx) {
        this.els.sfx = new Audio("assets/sfx/select.mp3");
        this.els.sfx.volume = 0.4;
      }
      this.els.sfx.currentTime = 0;
      const p = this.els.sfx.play();
      if (p && p.catch) p.catch(() => {});
    } catch {}
  },

  // Show initial screen
  showInitialScreen() {
    this.showScreen("home");
  },

  /* ---------- Project Cards ---------- */
  cardThumb(src) {
    return `<div class="thumb"><img src="${src}" alt="" loading="lazy"
      onerror="this.closest('.thumb').remove()"></div>`;
  },

  renderProjectCard(project, index, isFeatured = false) {
    const a = document.createElement("a");
    a.className = `card${isFeatured ? " feat" : ""}`;
    a.href = project.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.dataset.id = project.id;
    a.style.setProperty("--tilt", ((this.hash(project.name) % 5) - 2) * 0.8 + "deg");
    a.style.setProperty("--d", index * 50 + "ms");
    a.style.setProperty("--lc", project.langColor || "#00a5e6");

    const hasThumb = project.thumbnail && project.thumbnail !== "assets/images/projects/.jpg";
    const thumbHtml = hasThumb ? this.cardThumb(project.thumbnail) : "";

    // Preview image in header (above description) - uses PNG screenshot if available
    const previewSrc = project.preview || project.thumbnail;
    const previewHtml = previewSrc ? `
      <div class="card-preview">
        <img src="${previewSrc}" alt="${project.name}" loading="lazy"
             onerror="this.style.display='none'">
      </div>
    ` : '';

    // Clean description: remove leading ">" characters (from GitHub README formatting)
    const cleanDesc = project.description ? project.description.replace(/^>\s*/, '') : '';

    a.innerHTML = `
      ${previewHtml}
      <span class="lang" style="--lc:${project.langColor || '#00a5e6'}">${project.language || 'Web'}</span>
      <div class="card-body">
        <h3>${project.name}</h3>
        <p>${cleanDesc}</p>
      </div>
    `;
    return a;
  },

  renderProjects(list, container, isFeatured = false) {
    container.innerHTML = "";
    list.forEach((p, i) => {
      container.appendChild(this.renderProjectCard(p, i, isFeatured));
    });
  },

  /* ---------- Skills Screen ---------- */
  renderSkills(skillBars) {
    const grouped = {};
    for (const skill of skillBars) {
      if (!grouped[skill.category]) grouped[skill.category] = [];
      grouped[skill.category].push(skill);
    }

    let html = "";
    for (const [category, skills] of Object.entries(grouped)) {
      html += `
        <div class="skill-group">
          <h3>${category}</h3>
          ${skills.map((s, i) => `
            <div class="skill-row" style="--d:${i * 80}ms">
              <span class="name">${s.name}</span>
              <div class="skill-bar">
                <div class="fill" style="width:0%;--target:${s.level}%"></div>
              </div>
              <span class="lv">${s.level}</span>
            </div>
          `).join("")}
        </div>
      `;
    }
    this.els.skillsBody.innerHTML = html;

    // Animate bars
    requestAnimationFrame(() => {
      this.els.skillsBody.querySelectorAll(".fill").forEach(fill => {
        const target = fill.style.getPropertyValue("--target");
        fill.style.width = target;
      });
    });
  },

  /* ---------- Detail Modal ---------- */
  openProjectModal(project) {
    this.els.modalTag.textContent = "PROYECTO";
    this.els.modalTitle.textContent = project.name;
    this.els.modalMeta.innerHTML = `
      <span><span class="meta-label">LENGUAJE</span><span class="meta-value">${project.language || 'Web'}</span></span>
      <span><span class="meta-label">ESTRELLAS</span><span class="meta-value">★ ${project.stars || 0}</span></span>
      <span><span class="meta-label">ACTUALIZADO</span><span class="meta-value">${project.updated ? new Date(project.updated).toLocaleDateString('es-ES') : '—'}</span></span>
    `;

    const demoBtn = project.demoUrl ? `
        <a class="cv-btn" href="${project.demoUrl}" target="_blank" rel="noopener" style="background:var(--p3r-blue);color:var(--p3r-white);">
          <span>Ver página ↗</span>
        </a>
      ` : '';

    // Clean description for modal too
    const cleanDesc = project.description ? project.description.replace(/^>\s*/, '') : 'Sin descripción disponible.';

    this.els.modalBody.innerHTML = `
      <section class="modal-section">
        <h3 class="modal-section-title">Descripción</h3>
        <p>${cleanDesc}</p>
      </section>
      <section class="modal-section">
        <h3 class="modal-section-title">Enlaces</h3>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${demoBtn}
          <a class="cv-btn" href="${project.url}" target="_blank" rel="noopener" style="background:var(--p3r-black);color:var(--p3r-white);">
            <span>Ver en GitHub ↗</span>
          </a>
        </div>
      </section>
    `;

    this.els.detailModal.hidden = false;
    document.body.style.overflow = "hidden";
    this.els.modalClose.focus();
  },

  closeModal() {
    this.els.detailModal.hidden = true;
    document.body.style.overflow = "";
  },

  /* ---------- Ambient ---------- */
  startClock() {
    setInterval(() => {
      this.els.clock.textContent =
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " · COT";
    }, 1000);
  },

  startParallax() {
    if (this.reducedMotion) return;
    const stripes = document.getElementById("bg-stripes");
    const halftone = document.getElementById("bg-halftone");
    // Only apply parallax to IMAGES (.menu-art that are <img>), not videos
    const arts = [...document.querySelectorAll(".menu-art:not(video)")];
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener("mousemove", e => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      stripes.style.transform = `translate(${cx * 22}px, ${cy * 14}px)`;
      halftone.style.transform = `translate(${cx * -34}px, ${cy * -22}px)`;
      arts.forEach(a => {
        if (a.isConnected)
          a.style.transform = `translate(${cx * 14}px, ${cy * 9}px) scale(1.04)`;
      });
      requestAnimationFrame(loop);
    };
    loop();
  },

  startCursor() {
    if (!matchMedia("(pointer:fine)").matches || this.reducedMotion) return;
    const cur = this.els.cursor;
    if (!cur) return;
    document.body.classList.add("cursor-on");
    let x = -100, y = -100, frame = 0, last = 0, visible = false;
    addEventListener("mousemove", e => {
      x = e.clientX; y = e.clientY;
      if (!visible) { cur.style.display = "block"; visible = true; }
      const t = e.target;
      const overLink = t.closest &&
        t.closest("a,button,.card,.menu-item,.back-hint,.modal-close,.cv-btn,.contact-chip,.form-send");
      cur.classList.toggle("link", !!overLink);
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => {
      cur.style.display = "none"; visible = false;
    });
    const tick = ts => {
      if (ts - last >= 50) { frame = (frame + 1) % 30; last = ts; cur.style.backgroundPosition = -frame * 48 + "px 0"; }
      cur.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },

  /* ---------- Form Status ---------- */
  showFormStatus(message, isError = false) {
    this.els.formStatus.textContent = message;
    this.els.formStatus.style.color = isError ? "var(--p3r-red)" : "var(--p3r-blue)";
  },

  clearFormStatus() {
    this.els.formStatus.textContent = "";
  },

  setFormSubmitting(submitting) {
    const btn = this.els.contactForm.querySelector(".form-send");
    if (btn) {
      btn.disabled = submitting;
      btn.querySelector("span").textContent = submitting ? "Enviando..." : "Enviar ➤";
    }
  }
};