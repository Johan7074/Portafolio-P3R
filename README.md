# Portafolio P3R - Johan Montealegre

> Portafolio personal temático de **Persona 3 Reload** para Johan Montealegre, estudiante de ADSO en el SENA.

---

## ⛧ Vista Previa ⛧

---

![Vista previa de Johan7074](./assets/preview.png)


## ⛧ Características ⛧

- **Temática P3R completa**: Estética visual inspirada en Persona 3 Reload (colores, tipografía ransom-note, transiciones diagonales)
- **Arquitectura MVC**: Separación clara Model/View/Controller (idéntica al catálogo P3R)
- **5 Pantallas**: Home, Proyectos, Habilidades, Sobre Mí, Contacto
- **Transiciones diagonales (wipe)**: Animación de 340ms con flash entre pantallas
- **Menú dinámico**: Arte de fondo por pantalla (imágenes/video)
- **Parallax en fondo**: Rayas animadas, halftone, estrellas que reaccionan al mouse
- **Datos en vivo**: Repositorios de GitHub cargados via API
- **Navegación por teclado**: Flechas, Enter, ESC, botones laterales del mouse
- **Cursor personalizado**: Sprite animado (cuando assets existen)
- **Audio**: Toggle con sonido de selección
- **Sin build step**: HTML/CSS/JS vanilla puro

## ⛧ Ejecutar localmente ⛧

```bash
cd Portafolio_P3R
python -m http.server 8080
# Abrir http://localhost:8080
```

O con Node.js:
```bash
npx serve .
```

## 📁 Estructura

```
Portafolio_P3R/
├── index.html           # Entry point
├── css/
│   └── style.css        # Estilos P3R completos
├── js/
│   ├── model.js         # Datos: perfil, skills, GitHub API
│   ├── view.js          # Renderizado: cards, modal, ransom, parallax
│   └── controller.js    # Eventos: nav, teclado, transiciones
├── assets/
│   ├── menus/           # Arte de fondo por pantalla
│   │   ├── home.jpg
│   │   ├── projects.jpg
│   │   ├── skills.mp4
│   │   ├── about.jpg
│   │   └── contact.jpg
│   ├── images/
│   │   ├── hero.svg     # Personaje principal (home)
│   │   ├── me.svg       # Foto perfil (about)
│   │   └── projects/    # Thumbnails de proyectos
│   ├── cv/
│   │   └── Johan_Montealegre_CV.pdf
│   ├── cursors/
│   │   ├── normal.png
│   │   └── link.png
│   └── sfx/
│       └── select.mp3
└── README.md
```

## ⛧ Controles ⛧

| Tecla | Acción |
|-------|--------|
| ↑ / ↓ | Navegar menú (Home) |
| ← / → | Cambiar pestaña (sub-pantallas) |
| Enter | Confirmar / Entrar |
| Esc | Volver al Home |
| Mouse lateral atrás | Volver al Home |
| Mouse lateral adelante | Siguiente pestaña |


## ⛧ API GitHub ⛧

Los repositorios se cargan automáticamente de:
```
https://api.github.com/users/Johan7074/repos?sort=updated&per_page=20
```

Se filtran forks y se ordenan por fecha de actualización.

## 🔧 Formulario de contacto

Usa [FormSubmit.co](https://formsubmit.co/) - configurado para `johanromero7074@gmail.com`.
El primer envío requiere activación por email.

## 📄 Licencia

Proyecto personal de aprendizaje. Assets de Persona 3 Reload © ATLUS/SEGA.
Código propio bajo MIT.

---

**Johan Montealegre** · ADSO SENA · Girardot, Colombia  
⛧ johanromero7074@gmail.com · 🐙 [GitHub](https://github.com/Johan7074)
