# Changelog - Portafolio-P3R

## 2026-12-10 - Fixes críticos videos fondo + UI + GitHub repos

### 🎬 Videos de fondo (HABILIDADES / ABOUT)
- **Problema**: Videos no aparecían (negro)
- **Causas múltiples**:
  1. Rutas incorrectas: `fu.mp4` → `about.mp4`, `personas.jpg` → `proyectos.jpg`
  2. Wrappers dentro de `#bg` (z-index: 0) tapados por `#shell` (z-index: 10)
  3. Clase `.menu-art` en `<video>` heredaba `opacity: 0`
  4. Controller ponía `opacity: 1` inline y no limpiaba al salir
  5. Parallax aplicaba `transform` a videos rompiendo layout
  6. Videos no cargaban metadata al estar ocultos (`video.load()` forzado)

- **Archivos modificados**:
  - `index.html`: Rutas corregidas, wrappers movidos fuera de `#bg`, quitada clase `menu-art` de videos
  - `css/style.css`: Wrappers con `position:fixed; z-index:1`, reglas `opacity` via `body[data-screen]`
  - `js/controller.js`: `playBackgroundVideo()` solo reproduce, `video.load()` forzado, reintentos en `canplay` + timeout 3s
  - `js/view.js`: Parallax selector `.menu-art:not(video)`

### 🎮 UI / HUD
- Botones HUD (NAVEGAR, CAMBIAR PESTAÑA, CONFIRMAR, VOLVER): borde blanco sutil `1.5px solid rgba(255,255,255,0.5)` sin sombra
- Flechas ↑↓ centradas con `inline-flex` + `align-items: center`
- Botón "ESC · VOLVER": tema oscuro (fondo negro, borde blanco sutil, hover azul)

### 📦 Repositorios GitHub
- **Problema**: Solo se mostraban 8 repos (límite hardcodeado)
- **Fix**: `model.js` línea 172: `slice(0, 8)` → `slice(0, 20)`
- Cache invalidado: `CACHE_KEY: "v3"` → `"v4"`

### 📁 Archivos modificados totales
| Archivo | Cambios |
|---------|---------|
| `index.html` | Rutas videos/imagen, estructura wrappers, clases video |
| `css/style.css` | HUD keys, ESC VOLVER, wrappers fixed, parallax exclusión, opacity rules |
| `js/controller.js` | `playBackgroundVideo` rewrite, video.load, retry logic |
| `js/view.js` | Parallax exclude videos |
| `js/model.js` | Límite repos 8→20, cache v4 |

### 🔧 Git
- Repo local inicializado y conectado a `https://github.com/Johan7074/Portafolio-P3R`
- Merge con historial remoto (`--allow-unrelated-histories`)
- Push final: `git push origin master:main`

### ✅ Verificación final
- [x] HOME → `home.mp4` funciona
- [x] HABILIDADES → `skills.mp4` funciona (loop, muteado, pantalla completa)
- [x] ABOUT → `about.mp4` funciona
- [x] Transiciones suaves entre pantallas (fade 0.55s)
- [x] Sin fondo negro al volver a HOME
- [x] PROYECTOS → muestra hasta 20 repos
- [x] HUD botones estilizados correctamente
- [x] ESC VOLVER tema oscuro coherente