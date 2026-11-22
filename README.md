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
  <img src="https://img.shields.io/badge/Tests-72_Passing-6E9F18" alt="Tests passing" />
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
- No existe integración con una base de datos ni autenticación real; el servidor Express incorporado se utiliza únicamente para enviar notificaciones por correo mediante Resend.

## Project Status

**Academic MVP · In development**

Desarrollado en el contexto de la asignatura **Full Stack II**.
## Portal público de empleos y administración de vacantes

- El portal público está disponible en `/empleos` y no requiere iniciar sesión.
- El formulario de postulación solicita RUT chileno válido y currículum en PDF (máximo 5 MB).
- El RUT se incluye en el aviso por correo y se conserva junto al perfil del candidato; el PDF se adjunta al correo de notificación y no se guarda en `localStorage`.
- Las personas interesadas pueden revisar las vacantes publicadas y postular desde `/postular/:id`.
- Al enviar una postulación, el sistema registra o reutiliza el perfil del candidato y crea automáticamente una solicitud asociada a la vacante, con estado `Pendiente` y un evaluador inicial asignado.
- El perfil Analista de Reclutamiento administra las publicaciones desde `Vacantes`: crear, editar, publicar, dejar como borrador, cerrar o eliminar vacantes.
- Solo las vacantes con estado `Publicada` se muestran en el portal externo.

### Persistencia del prototipo

Este repositorio es una aplicación de demostración y todavía no incluye un backend de persistencia ni conexión a una base de datos. Se incorporó un servidor Express limitado al envío de avisos por correo con Resend; los datos de candidatos, solicitudes y vacantes siguen almacenándose en el navegador. Para compartir datos entre distintos dispositivos y usuarios reales, se requiere integrar un backend de persistencia y una base de datos (por ejemplo, PostgreSQL o Supabase). En esta entrega, los datos de candidatos, solicitudes y vacantes se conservan en `localStorage` del navegador para mantener la continuidad entre recargas en el mismo equipo; esto no sustituye una base de datos compartida ni debe utilizarse como almacenamiento de producción para datos personales.


## Avisos por correo en postulaciones (Resend)

Al enviar el formulario de una vacante, AquaSelect valida el RUT chileno y recibe un currículum PDF de hasta 5 MB. El servidor Express valida nuevamente los datos y envía por Resend un aviso al correo configurado, incluyendo el RUT y el CV como archivo adjunto. El archivo se procesa en memoria para el envío y no se guarda en `localStorage` ni en el disco del servidor. La API key se mantiene únicamente en el backend y nunca se envía al navegador.

### Configuración local

1. Usa Node.js 20.6 o superior.
2. En la carpeta `finalproj`, crea tu archivo local de variables de entorno copiando el ejemplo:
   ```bash
   cp .env.example .env
   ```
   En Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Edita `.env` y configura:
   - `RESEND_API_KEY`: una API key nueva generada en Resend.
   - `CORREO_NOTIFICACIONES`: dirección que recibirá los avisos de nuevas postulaciones. Mientras uses `onboarding@resend.dev`, debe ser el correo de tu propia cuenta Resend; para enviar a otros destinatarios, verifica un dominio y configura un remitente de ese dominio.
   - `RESEND_FROM_EMAIL`: remitente permitido en tu cuenta de Resend. Para producción, configura un dominio verificado.
4. Instala las dependencias:
   ```bash
   npm install
   ```
5. Abre dos terminales dentro de `finalproj`:
   - Terminal 1: `npm run server` (servidor de correo en `http://localhost:3001`).
   - Terminal 2: `npm run dev` (aplicación web Vite, normalmente `http://localhost:5173`).

Vite reenvía las solicitudes `/api/*` al servidor Express. Si el servidor de correo no está iniciado o Resend rechaza el envío, el formulario muestra un error y no marca la postulación como completada.

**Seguridad:** no compartas la API key, no la escribas en archivos `VITE_*` ni en el código React. El archivo `.env` está excluido de Git; comparte únicamente `.env.example` sin credenciales.
