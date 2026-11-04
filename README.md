 <p align="center">
  <img src="docs/img/encabezado-aquaselect.png" width="100%" alt="AquaSelect — Gestión de evaluaciones psicolaborales" />
</p>

<h1 align="center">AquaSelect</h1>

<p align="center">
  Plataforma web para la gestión de evaluaciones psicolaborales
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Bootstrap_5-7952B3?logo=bootstrap&logoColor=white" alt="Bootstrap 5" />
  <img src="https://img.shields.io/badge/React_Router-CA4245?logo=reactrouter&logoColor=white" alt="React Router" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Academic_MVP-0D9488" alt="Academic MVP" />
  <img src="https://img.shields.io/badge/Tests-82_Passing-6E9F18" alt="Tests passing" />
</p>

---

## Overview

**AquaSelect** es un MVP académico desarrollado para mejorar la gestión de evaluaciones psicolaborales en los procesos de reclutamiento y selección de AquaChile.

La plataforma centraliza la información de candidatos, permite gestionar solicitudes de evaluación y registrar resultados, ofreciendo una interfaz organizada para apoyar el seguimiento de los procesos de selección.

## Features

- **Candidate Management** — Registro, consulta y edición de candidatos.
- **Evaluation Requests** — Creación y seguimiento de solicitudes de evaluación.
- **Psychological Evaluations** — Registro de resultados y observaciones.
- **Role-Based Interfaces** — Acceso a funcionalidades según el perfil seleccionado.
- **Search & Filtering** — Búsqueda y organización de la información.
- **Indicators Dashboard** — Visualización de indicadores del proceso.
- **Responsive Interface** — Diseño adaptable a distintos tamaños de pantalla.

## Tech Stack

| Tecnología | Uso |
|---|---|
| [React](https://react.dev/) | Construcción de interfaces mediante componentes |
| [Vite](https://vite.dev/) | Entorno de desarrollo y compilación |
| [Bootstrap 5](https://getbootstrap.com/) | Diseño y estilos responsive |
| [React Router](https://reactrouter.com/) | Navegación entre páginas |
| [Vitest](https://vitest.dev/) | Ejecución de pruebas automatizadas |

## Getting Started

### Prerequisites

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/)
- npm, incluido con Node.js
- Git

### Installation

Clona el repositorio y accede a la carpeta del proyecto:

```bash
git clone https://github.com/sebarros/Project_AquaSelect.git
cd Project_AquaSelect
npm install
```

### Development

Inicia el servidor de desarrollo con:

```bash
npm run dev
```

Vite mostrará en la terminal la dirección local para abrir la aplicación en el navegador.

## Testing & Build

Ejecuta las pruebas automatizadas:

```bash
npm test
```

Genera la compilación de producción:

```bash
npm run build
```

Los archivos generados estarán disponibles en la carpeta `dist/`.

## Project Structure

```text
src/
├── components/   # Componentes reutilizables de la interfaz
├── data/         # Datos de la aplicación
├── pages/        # Páginas de la aplicación
├── test/         # Archivos de pruebas
├── utils/        # Funciones auxiliares y validaciones
├── App.jsx       # Componente principal de la aplicación
├── App.test.jsx  # Pruebas del componente principal
├── index.css     # Estilos globales
└── main.jsx      # Punto de entrada de la aplicación
```

## Project Context

AquaSelect aborda la necesidad de organizar y digitalizar tareas relacionadas con las evaluaciones psicolaborales, reduciendo la dependencia de procesos manuales y facilitando el acceso a la información durante la selección de candidatos.

El proyecto se desarrolla como una **prueba de concepto académica** para la asignatura **Full Stack II**, con foco en la interfaz, los flujos de trabajo y la validación de funcionalidades.

## Team Members

| Name | GitHub |
|---|---|
| Sebastián Barros | [@sebarros](https://github.com/sebarros) |
| Sebastián Mansilla | [@seba-l1g](https://github.com/seba-l1g) |
| Alonso Contreras | [@thealonsiiniix](https://github.com/thealonsiiniix) |

## Current Limitations

- Los datos se gestionan en memoria y no se conservan al recargar la aplicación.
- El inicio de sesión es simulado; no implementa autenticación real.
- No existe integración con una base de datos o servicios backend por el momento.

## Project Status

**Academic MVP · In development**

Desarrollado en el contexto de la asignatura **Full Stack II**.
## Portal público de empleos y administración de vacantes

- El portal público está disponible en `/empleos` y no requiere iniciar sesión.
- Las personas interesadas pueden revisar las vacantes publicadas y postular desde `/postular/:id`.
- Al enviar una postulación, el sistema registra o reutiliza el perfil del candidato y crea automáticamente una solicitud asociada a la vacante, con estado `Pendiente`. El evaluador se asigna automáticamente: el que tenga menos solicitudes activas (ver `src/utils/assignment.js`). Las solicitudes originadas en el portal se marcan con la etiqueta **Portal** en el sistema interno y guardan experiencia, disponibilidad y motivación del postulante.
- El perfil Analista de Reclutamiento administra las publicaciones desde `Vacantes`: crear, editar, publicar, dejar como borrador, cerrar o eliminar vacantes.
- Solo las vacantes con estado `Publicada` se muestran en el portal externo. Se incluyen 10 vacantes iniciales (una por cada cargo del sistema).
- `/empleos` es la pantalla de bienvenida del portal (mismo estilo del login) y `/empleos/vacantes` el listado de vacantes. Desde el login hay un panel de acceso al portal.

### Persistencia del prototipo

Este repositorio es una aplicación frontend de demostración y actualmente no incluye servidor ni conexión a una base de datos. Para que el portal y el sistema interno compartan los datos entre distintos dispositivos y usuarios reales, se requiere integrar un backend y una base de datos (por ejemplo, una API propia con PostgreSQL o un servicio como Supabase). En esta entrega, los datos de candidatos, solicitudes y vacantes se conservan en `localStorage` del navegador para mantener la continuidad entre recargas en el mismo equipo; esto no sustituye una base de datos compartida ni debe utilizarse como almacenamiento de producción para datos personales.

## Publicar en internet

1. `npm install` y `npm run build` generan la carpeta `dist/`.
2. **Netlify (más simple):** entra a app.netlify.com/drop y arrastra la carpeta `dist/`. El archivo `public/_redirects` ya hace que `/login` y `/empleos` funcionen al recargar.
3. **Vercel:** importa el repositorio de GitHub en vercel.com. `vercel.json` ya incluye la regla de rutas. Build: `npm run build`, salida: `dist`.
4. El usuario y la contraseña del login son simulados y viajan dentro del código del sitio; sirve para demostración, no para datos reales.
