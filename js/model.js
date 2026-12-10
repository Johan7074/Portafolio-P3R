/* =====================================================================
   MODEL — Data & state for Johan Montealegre P3R Portfolio
   ===================================================================== */

const Model = {

  // ---- State ----
  state: {
    screen: "home",
    menuIndex: 0,
    projectsLoaded: false,
    skillsLoaded: false,
    githubRepos: [],
    featuredProjects: []
  },

  // ---- Profile Data (from resume + GitHub) ----
  profile: {
    name: "Johan Montealegre",
    title: "Estudiante ADSO · SENA",
    location: "Girardot, Cundinamarca, Colombia",
    email: "johanromero7074@gmail.com",
    phone: "(+57) 323 9143572",
    github: "https://github.com/Johan7074",
    linkedin: "https://linkedin.com/in/johan-montealegre",
    bio: "Estudiante de Análisis y Desarrollo de Software (ADSO) en el SENA | Desarrollo Web & Bases de Datos",
    summary: "Estudiante de Tecnología en Análisis y Desarrollo de Software (ADSO) en el SENA (etapa lectiva), en búsqueda de contrato de aprendizaje. Cuento con bases sólidas en desarrollo web, bases de datos, diseño UI/UX y levantamiento de requerimientos. Me motiva la creación de interfaces claras y usables, así como la resolución estructurada de problemas. Destaco por mi rápida capacidad de aprendizaje, adaptación a nuevas tecnologías y compromiso para aportar valor al equipo desde el primer día.",
    skills: [
      { category: "Lenguajes de Programación", items: ["JavaScript", "Python", "HTML5", "CSS3", "SQL"] },
      { category: "Bases de Datos", items: ["PostgreSQL", "MySQL", "MongoDB (diseño de esquemas y optimización de consultas)"] },
      { category: "Diseño UI/UX y Requerimientos", items: ["Figma", "Prototipado de interfaces", "Levantamiento y redacción de historias de usuario"] },
      { category: "Herramientas y DevOps", items: ["Git", "GitHub", "Docker", "CI/CD (GitHub Actions)", "Linux"] },
      { category: "Flujo de Trabajo con IA", items: ["Claude Code", "GitHub Copilot (refactorización, generación de pruebas, optimización)"] }
    ],
    education: [
      {
        title: "Tecnólogo en Análisis y Desarrollo de Software (ADSO)",
        institution: "Servicio Nacional de Aprendizaje (SENA)",
        period: "2026 – En curso (Etapa Lectiva)",
        details: [
          "Desarrollo de ejercicios prácticos y laboratorios enfocados en lógica de programación, modelado de bases de datos relacionales/no relacionales y arquitectura web.",
          "Levantamiento de requerimientos funcionales y no funcionales, documentación técnica y creación de historias de usuario bajo metodologías ágiles.",
          "Implementación de control de versiones colaborativo con Git y GitHub."
        ]
      }
    ],
    competencies: [
      "Resolución estructurada de problemas y pensamiento analítico",
      "Autonomía y aprendizaje continuo",
      "Análisis de datos y modelado lógico",
      "Comunicación efectiva para la documentación de requerimientos técnicos"
    ],
    interests: [
      "Programación y exploración de hardware",
      "Videojuegos Souls-like y narrativos",
      "Gimnasio, natación, ciclismo, running",
      "Cocina"
    ]
  },

  // ---- Skills for Skills Screen (progress bars) ----
  // Scale 1-100 (percentage-like), displayed as integer
  // Visual: black bg with P3R blue/red stripes (skill gauge style)
  skillBars: [
    { name: "JavaScript", level: 90, category: "Frontend" },
    { name: "Python", level: 85, category: "Backend" },
    { name: "HTML / CSS", level: 95, category: "Frontend" },
    { name: "SQL / PostgreSQL", level: 80, category: "Database" },
    { name: "MongoDB", level: 75, category: "Database" },
    { name: "Git / GitHub", level: 90, category: "Tools" },
    { name: "Docker", level: 70, category: "Tools" },
    { name: "Figma / UI Design", level: 85, category: "Design" },
    { name: "Linux", level: 75, category: "Tools" }
  ],

  // ---- Featured Projects (manual curation) ----
  // Solo Portafolio P3R y Primera Pagina como destacados
  featuredProjectsData: [
    {
      id: "Portafolio-P3R",
      name: "Portafolio P3R",
      description: "Portafolio temático de Persona 3 Reload con arquitectura MVC, transiciones diagonales, ransom-note typography y menús dinámicos. Vanilla JS sin build step.",
      language: "JavaScript",
      langColor: "#f7df1e",
      featured: true,
      stars: 0,
      url: "https://github.com/Johan7074/Portafolio-P3R",
      thumbnail: "assets/images/projects/portfolio-p3r.svg",
      preview: "assets/images/projects/portfolio-p3r.png",
      demoUrl: "https://johan7074.github.io/Portafolio-P3R/"
    },
    {
      id: "1-Primera_pagina",
      name: "Primera Pagina",
      description: "Mi primera página web creada durante el aprendizaje. Estructura HTML semántica, estilos CSS y diseño responsive básico.",
      language: "HTML",
      langColor: "#e34f26",
      featured: true,
      stars: 2,
      url: "https://github.com/Johan7074/1-Primera_pagina",
      thumbnail: "assets/images/projects/1-primera_pagina.svg",
      preview: "assets/images/projects/1-primera_pagina.png",
      demoUrl: "https://zaiferofficial.github.io/Zaifer/"
    }
  ],

  // ---- Data Loading ----
  CACHE_KEY: "p3r-github-repos-v4",
  CACHE_DURATION: 1000 * 60 * 30, // 30 minutes

  async loadAllData() {
    try {
      // Load GitHub repos
      await this.loadGitHubRepos();
      this.state.projectsLoaded = true;
      return true;
    } catch (err) {
      console.error("Failed to load data:", err);
      return false;
    }
  },

  getCachedRepos() {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (!cached) return null;
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp > this.CACHE_DURATION) return null;
      return data;
    } catch {
      return null;
    }
  },

  setCachedRepos(data) {
    try {
      localStorage.setItem(this.CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch {}
  },

  async loadGitHubRepos() {
    // Try cache first
    const cached = this.getCachedRepos();
    if (cached) {
      this.state.githubRepos = cached.githubRepos;
      this.state.featuredProjects = cached.featuredProjects;
      console.log("Loaded repos from cache");
      return;
    }

    try {
      const res = await fetch("https://api.github.com/users/Johan7074/repos?sort=updated&per_page=20");

      // Handle rate limiting
      if (res.status === 403 || res.status === 429) {
        const resetTime = res.headers.get("X-RateLimit-Reset");
        const waitTime = resetTime ? (resetTime * 1000 - Date.now()) : 3600000;
        console.warn(`GitHub API rate limited. Reset in ${Math.ceil(waitTime/1000/60)} min. Using featured projects only.`);
        throw new Error("RATE_LIMITED");
      }

      if (!res.ok) throw new Error(`GitHub API: ${res.status}`);
      const repos = await res.json();

      // Filter out forks, profile README repo (Johan7074), and sort by updated
      const filteredRepos = repos
        .filter(r => !r.fork && r.name !== "Johan7074")
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

      // Fetch README for each repo to get better descriptions
      // Limit to first 20 repos to avoid rate limiting
      const reposToFetch = filteredRepos.slice(0, 20);
      const reposWithReadme = await Promise.all(reposToFetch.map(async (repo) => {
        let readmeContent = "";
        try {
          const readmeRes = await fetch(`https://api.github.com/repos/Johan7074/${repo.name}/readme`);
          if (readmeRes.ok) {
            const readmeData = await readmeRes.json();
            // Proper UTF-8 decoding for base64 content
            const binaryStr = atob(readmeData.content.replace(/\n/g, ''));
            const bytes = new Uint8Array(binaryStr.length);
            for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
            readmeContent = new TextDecoder('utf-8').decode(bytes);
          }
        } catch {}

        // Extract first meaningful paragraph from README
        const description = this.extractDescription(readmeContent, repo.description);

        // Check if repo has GitHub Pages (live demo)
        // New numbered repos that may have GitHub Pages enabled
        const pagesEnabledRepos = [
          "Portafolio-P3R",
          "1-Primera_pagina",
          "2-Pagina_presentacion",
          "3-Calculadora",
          "4-Formulario",
          "5-Calculadora_Avanzada"
        ];
        const hasPages = repo.has_pages || pagesEnabledRepos.includes(repo.name);
        let demoUrl = hasPages ? `https://johan7074.github.io/${repo.name}/` : null;

        // Custom demo URLs for specific repos (overrides the default)
        if (repo.name === "1-Primera_pagina") {
          demoUrl = "https://zaiferofficial.github.io/Zaifer/";
        }

        return {
          id: repo.name,
          name: this.formatRepoName(repo.name),
          description: description,
          language: repo.language,
          langColor: this.getLanguageColor(repo.language),
          stars: repo.stargazers_count,
          url: repo.html_url,
          demoUrl: demoUrl,
          updated: repo.updated_at,
          featured: this.featuredProjectsData.some(fp => fp.id === repo.name),
          thumbnail: this.getThumbnailPath(repo.name),
          preview: this.getPreviewPath(repo.name)
        };
      }));

      this.state.githubRepos = reposWithReadme;

      // Set featured projects (merge with manual data)
      // Preserve featured project's demoUrl if GitHub repo doesn't have one
      this.state.featuredProjects = this.featuredProjectsData.map(fp => {
        const githubRepo = this.state.githubRepos.find(r => r.id === fp.id);
        if (githubRepo) {
          return {
            ...fp,
            ...githubRepo,
            demoUrl: githubRepo.demoUrl || fp.demoUrl
          };
        }
        return fp;
      });

      // Cache the result
      this.setCachedRepos({
        githubRepos: this.state.githubRepos,
        featuredProjects: this.state.featuredProjects
      });

    } catch (err) {
      if (err.message === "RATE_LIMITED") {
        // Rate limited - use featured projects only, show message
        this.state.githubRepos = [];
        this.state.featuredProjects = this.featuredProjectsData;
        // We'll show a message in the UI via controller
        throw err; // Re-throw so controller knows
      }
      console.error("Failed to load GitHub repos:", err);
      this.state.githubRepos = [];
      this.state.featuredProjects = this.featuredProjectsData;
    }
  },

  extractDescription(readme, fallback) {
    if (!readme) return fallback || "Sin descripción";

    // Remove markdown headers, code blocks, images, links
    let text = readme
      .replace(/^#{1,6}\s.*$/gm, '') // headers
      .replace(/```[\s\S]*?```/g, '') // code blocks
      .replace(/`[^`]+`/g, '') // inline code
      .replace(/!\[.*?\]\(.*?\)/g, '') // images
      .replace(/\[.*?\]\(.*?\)/g, '') // links
      .replace(/[#>*\-_]{2,}/g, '') // horizontal rules, bullets
      .replace(/\n{2,}/g, '\n') // multiple newlines
      .trim();

    // Get first substantial paragraph
    const paragraphs = text.split('\n').filter(p => p.trim().length > 50);
    if (paragraphs.length > 0) {
      return paragraphs[0].substring(0, 300) + (paragraphs[0].length > 300 ? '...' : '');
    }

    return fallback || "Sin descripción";
  },

  formatRepoName(name) {
    return name
      .split(/[-_]/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  },

  getLanguageColor(lang) {
    const colors = {
      "JavaScript": "#f7df1e", "TypeScript": "#3178c6", "Python": "#3776ab",
      "HTML": "#e34f26", "CSS": "#1572b6", "Java": "#b07219",
      "C++": "#f34b7d", "C": "#555555", "C#": "#178600",
      "Go": "#00add8", "Rust": "#dea584", "PHP": "#4f5d95",
      "Ruby": "#701516", "Swift": "#fa7343", "Kotlin": "#7f52ff",
      "Shell": "#89e051", "Vue": "#42b883", "React": "#61dafb"
    };
    return colors[lang] || "#888888";
  },

  // Map GitHub repo names to local thumbnail files (SVG/PNG)
  // New numbered repos: 1-Primera_pagina, 2-Pagina_presentacion, 3-Calculadora, 4-Formulario, 5-Calculadora_Avanzada, Portafolio-P3R
  getThumbnailPath(repoName) {
    const map = {
      "Portafolio-P3R": "portfolio-p3r.svg",
      "1-Primera_pagina": "1-primera_pagina.svg",
      "2-Pagina_presentacion": "2-pagina_presentacion.svg",
      "3-Calculadora": "3-Calculadora.png",
      "4-Formulario": "4-Formulario.png",
      "5-Calculadora_Avanzada": "5-Calculadora_Avanzada.png"
    };
    return map[repoName] ? `assets/images/projects/${map[repoName]}` : `assets/images/projects/${repoName.toLowerCase()}.svg`;
  },

  // Map GitHub repo names to preview screenshots (PNG) - for card preview images
  getPreviewPath(repoName) {
    const map = {
      "Portafolio-P3R": "portfolio-p3r.png",
      "1-Primera_pagina": "1-primera_pagina.png",
      "2-Pagina_presentacion": "2-pagina_presentacion.png",
      "3-Calculadora": "3-Calculadora.png",
      "4-Formulario": "4-Formulario.png",
      "5-Calculadora_Avanzada": "5-Calculadora_Avanzada.png"
    };
    // Only return path if PNG exists (we'll check via onerror fallback)
    return map[repoName] ? `assets/images/projects/${map[repoName]}` : null;
  },

  // ---- Query Helpers ----
  getFeaturedProjects() {
    return this.state.featuredProjects;
  },

  getAllProjects() {
    return this.state.githubRepos;
  },

  getProjectById(id) {
    return this.state.githubRepos.find(p => p.id === id) ||
           this.state.featuredProjects.find(p => p.id === id);
  },

  getSkillBars() {
    return this.skillBars;
  },

  getSkillBarsByCategory() {
    const grouped = {};
    for (const skill of this.skillBars) {
      if (!grouped[skill.category]) grouped[skill.category] = [];
      grouped[skill.category].push(skill);
    }
    return grouped;
  }
};