/* =====================================================================
   CONTROLLER — Listens to user, updates Model, tells View.
   ===================================================================== */

const Controller = {

  transitioning: false,
  audioUnlocked: false,

  init() {
    View.init();

    this.bindMenu();
    this.bindKeyboard();
    this.bindAudioUnlock();
    this.bindAudioButton();
    this.bindProjectGrids();
    this.bindModal();
    this.bindContactForm();

    // Sync initial menu selection (Model defaults to 0 = Projects)
    View.setMenuSelection(Model.state.menuIndex);

    this.loadInitialData();
  },

  /* ---------- Data Loading ---------- */
  async loadInitialData() {
    try {
      await Model.loadAllData();
      // Initial renders
      this.renderProjects();
      this.renderSkills();
    } catch (err) {
      if (err.message === "RATE_LIMITED") {
        View.els.repoStatus.textContent = "Límite de API GitHub alcanzado. Mostrando solo proyectos destacados. Intenta más tarde.";
      } else {
        View.els.repoStatus.textContent = "Error cargando repositorios. Verifica conexión.";
      }
      this.renderProjects(); // Still render featured projects
      this.renderSkills();
    }
  },

  /* ---------- Navigation ---------- */
  goTo(screen) {
    if (this.transitioning || screen === Model.state.screen) return;
    this.transitioning = true;
    this.play();

    View.wipe(
      () => {
        Model.state.screen = screen;
        View.showScreen(screen);
        // Load screen-specific data
        if (screen === "projects") this.renderProjects();
        if (screen === "skills") this.renderSkills();
        // Play background video for this screen (if any)
        this.playBackgroundVideo(screen);
      },
      () => { this.transitioning = false; }
    );
  },

  playBackgroundVideo(screen) {
    if (screen === "home") return;

    const videoId = screen === "skills" ? "art-skills" : screen === "about" ? "art-about" : null;
    if (!videoId) return;

    const video = document.getElementById(videoId);
    if (!video || video.tagName !== "VIDEO") return;

    // Force video to load metadata (browsers may not load hidden videos)
    if (video.readyState < 2) {
      video.load();
    }

    const tryPlay = () => {
      video.currentTime = 0;
      const promise = video.play();
      if (promise) {
        promise.catch(() => {
          video.addEventListener("canplay", () => video.play().catch(() => {}), { once: true });
        });
      }
    };

    if (video.readyState >= 2) {
      tryPlay();
    } else {
      video.addEventListener("loadeddata", tryPlay, { once: true });
      // Fallback timeout in case loadeddata doesn't fire
      setTimeout(tryPlay, 3000);
    }
  },

  select(index) {
    const n = View.els.menuItems.length;
    const next = (index + n) % n;
    if (next !== Model.state.menuIndex) this.play();
    Model.state.menuIndex = next;
    View.setMenuSelection(next);
  },

  /* ---------- Projects Screen ---------- */
  renderProjects() {
    // Featured projects
    View.renderProjects(Model.getFeaturedProjects(), View.els.featGrid, true);

    // All repos
    const repos = Model.getAllProjects();
    if (repos.length > 0) {
      View.els.repoStatus.textContent = `${repos.length} repositorios públicos`;
      View.renderProjects(repos, View.els.repoGrid, false);
    } else {
      View.els.repoStatus.textContent = "No se encontraron repositorios públicos";
      View.els.repoGrid.innerHTML = "";
    }
  },

  bindProjectGrids() {
    // Featured grid
    View.els.featGrid.addEventListener("click", e => {
      const card = e.target.closest(".card");
      if (!card) return;
      e.preventDefault();
      const id = card.dataset.id;
      const project = Model.getProjectById(id);
      if (project) View.openProjectModal(project);
    });

    // Repo grid
    View.els.repoGrid.addEventListener("click", e => {
      const card = e.target.closest(".card");
      if (!card) return;
      e.preventDefault();
      const id = card.dataset.id;
      const project = Model.getProjectById(id);
      if (project) View.openProjectModal(project);
    });

    // Hover sound for project cards (both grids)
    [View.els.featGrid, View.els.repoGrid].forEach(grid => {
      grid.addEventListener("mouseenter", e => {
        const card = e.target.closest(".card");
        if (card) this.play();
      }, true); // use capture to catch before click
    });
  },

  /* ---------- Skills Screen ---------- */
  renderSkills() {
    View.renderSkills(Model.getSkillBars());
  },

  /* ---------- Modal ---------- */
  bindModal() {
    View.els.modalClose.addEventListener("click", () => View.closeModal());
    View.els.detailModal.querySelector(".modal-backdrop").addEventListener("click", () => View.closeModal());
  },

  /* ---------- Contact Form ---------- */
  bindContactForm() {
    View.els.contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);

      // Honeypot check
      if (formData.get("_honey")) return; // Bot detected, silently ignore

      View.setFormSubmitting(true);
      View.showFormStatus("Enviando mensaje...");

      try {
        // Using FormSubmit.co (configure your email in the form action)
        const response = await fetch("https://formsubmit.co/ajax/johanromero7074@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            name: formData.get("name"),
            email: formData.get("email"),
            message: formData.get("message"),
            _subject: "Nuevo mensaje desde Portafolio P3R",
            _template: "table"
          })
        });

        if (response.ok) {
          View.showFormStatus("¡Mensaje enviado correctamente!", false);
          form.reset();
        } else {
          throw new Error("Error en el envío");
        }
      } catch (err) {
        console.error("Form submit error:", err);
        View.showFormStatus("Error al enviar. Intenta de nuevo o escribe directo a johanromero7074@gmail.com", true);
      } finally {
        View.setFormSubmitting(false);
      }
    });
  },

  /* ---------- Audio ---------- */
  play() {
    if (this.audioUnlocked) View.playSelect();
  },

  bindAudioUnlock() {
    const tryPlayMusic = () => {
      const music = document.getElementById("bg-music");
      if (music) {
        music.volume = 0.3;
        const promise = music.play();
        if (promise) {
          promise.catch(() => {
            // Autoplay blocked, wait for user interaction
            this.waitForInteraction();
          });
        }
      }
    };

    const unlock = () => {
      this.audioUnlocked = true;
      const toggle = document.getElementById("audio-toggle");
      if (toggle) toggle.hidden = false;
      // Try again after user interaction
      const music = document.getElementById("bg-music");
      if (music && music.paused) {
        music.play().catch(() => {});
      }
    };

    // Try to play immediately on load
    tryPlayMusic();

    // Fallback: wait for first user interaction
    addEventListener("pointerdown", unlock, { once: true, capture: true });
    addEventListener("keydown", unlock, { once: true, capture: true });
  },

  waitForInteraction() {
    // Already have listeners from bindAudioUnlock, nothing extra needed
  },

  bindAudioButton() {
    const button = document.getElementById("audio-toggle");
    const music = document.getElementById("bg-music");
    if (!button || !music) return;

    // Show button immediately
    button.hidden = false;

    // Set initial button state based on music state
    const updateButton = () => {
      if (music.paused) {
        button.textContent = "🔇";
        button.setAttribute("aria-label", "Reproducir música");
      } else {
        button.textContent = "🔊";
        button.setAttribute("aria-label", "Pausar música");
      }
    };

    // Initial state
    updateButton();

    // Listen to music events to keep button in sync
    music.addEventListener("play", updateButton);
    music.addEventListener("pause", updateButton);

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      if (music.paused) {
        music.play().catch(() => {});
      } else {
        music.pause();
      }
    });
  },

  /* ---------- Input Bindings ---------- */
  bindMenu() {
    View.els.menuItems.forEach((item, i) => {
      item.addEventListener("mouseenter", () => this.select(i));
      item.addEventListener("click", () => { this.play(); this.goTo(item.dataset.target); });
    });

    document.querySelectorAll("[data-back]").forEach(b =>
      b.addEventListener("click", () => this.goTo("home"))
    );

    // Clicking the name always takes you home
    document.getElementById("big-name").addEventListener("click", () => {
      if (Model.state.screen !== "home") this.goTo("home");
      else this.play();
    });
  },

  bindKeyboard() {
    // Mouse side buttons (back/forward) - button 3 = back, button 4 = forward
    addEventListener("mousedown", e => {
      if (e.button === 3) { // Back button
        e.preventDefault();
        if (Model.state.screen !== "home") this.goTo("home");
      } else if (e.button === 4) { // Forward button
        e.preventDefault();
        if (Model.state.screen !== "home") {
          const tabs = ["projects", "skills", "about", "contact"];
          const currentIdx = tabs.indexOf(Model.state.screen);
          const next = tabs[(currentIdx + 1) % tabs.length];
          this.goTo(next);
        }
      }
    });

    addEventListener("keydown", e => {
      // Modal ESC
      if (e.key === "Escape" && !View.els.detailModal.hidden) {
        View.closeModal();
        return;
      }

      if (Model.state.screen === "home") {
        if (e.key === "ArrowDown") { this.select(Model.state.menuIndex + 1); e.preventDefault(); }
        else if (e.key === "ArrowUp") { this.select(Model.state.menuIndex - 1); e.preventDefault(); }
        else if (e.key === "Enter") {
          this.goTo(View.els.menuItems[Model.state.menuIndex].dataset.target);
        }
        else if (e.key === "ArrowRight") { this.select(Model.state.menuIndex + 1); e.preventDefault(); }
        else if (e.key === "ArrowLeft") { this.select(Model.state.menuIndex - 1); e.preventDefault(); }
      } else {
        // Sub-screens: Left/Right to switch tabs
        const tabs = ["projects", "skills", "about", "contact"];
        const currentIdx = tabs.indexOf(Model.state.screen);
        if (e.key === "ArrowRight") {
          const next = tabs[(currentIdx + 1) % tabs.length];
          this.goTo(next);
          e.preventDefault();
        } else if (e.key === "ArrowLeft") {
          const prev = tabs[(currentIdx - 1 + tabs.length) % tabs.length];
          this.goTo(prev);
          e.preventDefault();
        } else if (e.key === "Escape") {
          this.goTo("home");
        }
      }
    });
  }
};

Controller.init();