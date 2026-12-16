<p align="center">
  <img src="docs/img/encabezado-aquaselect.png" width="100%" alt="AquaSelect — Gestión de evaluaciones psicolaborales" />
</p>

<h1 align="center">AquaSelect</h1>
<p align="center">Plataforma web para la gestión de reclutamiento, selección y evaluaciones psicolaborales</p>
<p align="center">
  <img src="https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Bootstrap_5-7952B3?logo=bootstrap&logoColor=white" alt="Bootstrap" />
  <img src="https://img.shields.io/badge/Java_21-ED8B00?logo=openjdk&logoColor=white" alt="Java" />
  <img src="https://img.shields.io/badge/Spring_Boot-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot" />
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker" />
</p>
<p align="center">
  <img src="https://img.shields.io/badge/Estado-MVP_Full_Stack-0D9488" alt="Estado" />
  <img src="https://img.shields.io/badge/Cobertura_backend-100%25-6E9F18" alt="Cobertura backend documentada" />
</p>

---

## Descripción general

**AquaSelect** es una plataforma full stack desarrollada para digitalizar la gestión de evaluaciones psicolaborales en los procesos de reclutamiento y selección de AquaChile.

Centraliza candidatos, solicitudes, vacantes, currículums y resultados de evaluación en un sistema con autenticación, persistencia en PostgreSQL e interfaces diferenciadas por rol. Facilita el seguimiento operativo y el análisis de indicadores para la toma de decisiones.

## Funcionalidades

- **Gestión de candidatos** — Registro, consulta y edición de candidatos y sus antecedentes.
- **Solicitudes de evaluación** — Creación, asignación y seguimiento de solicitudes de evaluación.
- **Evaluaciones psicolaborales** — Registro de observaciones, resultados e informes.
- **Gestión de vacantes** — Creación, edición y publicación de ofertas laborales.
- **Portal público de empleos** — Consulta de vacantes y postulación con CV en PDF sin iniciar sesión.
- **Acceso por roles** — Autenticación JWT y permisos diferenciados por perfil.
- **Panel de jefatura** — Indicadores, filtros, carga por evaluador, tiempos promedio y exportación a Excel.
- **Asistente de IA** — Apoyo al análisis de CV mediante Groq.
- **Notificaciones por correo** — Avisos de postulación mediante Resend.
- **Diseño adaptable** — Interfaz adaptable a distintos tamaños de pantalla.

### Roles de usuario

| Rol | Funciones principales |
|---|---|
| Analista de Reclutamiento | Gestionar candidatos, solicitudes, asignaciones y vacantes. |
| Profesional Evaluador | Consultar solicitudes asignadas, registrar evaluaciones y resultados. |
| Jefatura | Supervisar indicadores, solicitudes, candidatos, vacantes e informes. |
| Postulante | Consultar ofertas públicas y enviar postulaciones. |

## Tecnologías

| Tecnología | Uso |
|---|---|
| React 19 · Vite · Bootstrap 5 | Interfaz y compilación frontend |
| React Router | Navegación |
| Java 21 · Spring Boot 3.5.7 | API REST y lógica de negocio |
| Spring Security · JWT · BCrypt | Autenticación y autorización |
| Spring Data JPA · PostgreSQL | Persistencia relacional |
| Supabase Storage | Almacenamiento privado de CV |
| Swagger / OpenAPI | Documentación de API |
| Apache PDFBox · Apache POI | Procesamiento PDF y documentos Office |
| Groq · Resend | Asistencia IA y notificaciones |
| JUnit · Mockito · JaCoCo | Pruebas y cobertura backend |
| Docker Compose | Ejecución mediante contenedores |

## Arquitectura

```mermaid
flowchart LR
    U[Usuarios] --> F[React / Vite]
    F -->|REST + JWT| B[Spring Boot]
    B --> D[(Supabase PostgreSQL)]
    B --> S[Supabase Storage privado]
    B --> G[Groq API]
    B --> R[Resend API]
```

El frontend consume una API REST monolítica. El backend valida permisos, ejecuta la lógica de negocio y centraliza el acceso a datos y servicios externos.

## Instalación y ejecución

### Requisitos previos

- Node.js 22.22.2 o superior y npm.
- Java JDK 21 (Maven Wrapper incluido).
- Git.
- Proyecto Supabase con PostgreSQL y Storage.
- Docker, opcional.

### Configuración inicial

```bash
git clone https://github.com/sebarros/Project_AquaSelect.git
cd Project_AquaSelect
```

Copia `.env.example` a `.env` en la raíz (`Copy-Item .env.example .env` en PowerShell). Configura las variables siguientes sin publicar credenciales:

| Variables | Propósito |
|---|---|
| `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` | Conexión JDBC al Session Pooler de Supabase, puerto 5432 y `sslmode=require` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Acceso desde backend a Storage |
| `SUPABASE_STORAGE_BUCKET` | Bucket privado `aquaselect-cvs` |
| `JWT_SECRET` | Secreto aleatorio de al menos 32 bytes |
| `CORS_ORIGINS` | Orígenes permitidos |
| `SEED_*_PASSWORD` | Contraseñas iniciales según la plantilla |
| `GROQ_API_KEY`, `GROQ_MODEL` | Integración IA |
| `RESEND_API_KEY`, `CORREO_NOTIFICACIONES`, `RESEND_FROM_EMAIL` | Notificaciones opcionales |

Crea el bucket privado `aquaselect-cvs`. Para bases existentes, aplica las migraciones de `supabase/migrations/` desde SQL Editor. El backend usa `DDL_AUTO=update` por defecto.

### Ejecución local

**Terminal 1 — Backend (PowerShell)**

```powershell
./backend/run-local.ps1
```

En Linux/macOS o Git Bash: `./backend/run-local.sh`.

**Terminal 2 — Frontend**

```bash
cd frontend
npm ci
npm run dev
```

| Servicio | URL local |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui/index.html |
| Portal de empleos | http://localhost:5173/empleos |

Vite redirige `/api` al backend local. Para dominios separados, configura `VITE_API_URL` en el frontend.

### Docker Compose

Desde la raíz, con `.env` configurado:

```bash
docker compose up --build
```

Frontend: `http://localhost:8081` · Backend: `http://localhost:8080`.

## Documentación de la API

Swagger permite consultar y probar los endpoints. Los recursos protegidos requieren autenticación JWT.

| Método | Endpoint | Función |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| POST | `/api/auth/login` | Inicio de sesión |
| GET | `/api/auth/me` | Usuario autenticado |
| GET | `/api/candidates` | Candidatos |
| GET | `/api/applications` | Solicitudes |
| GET | `/api/vacancies` | Vacantes |
| GET | `/api/vacancies/public` | Ofertas publicadas |
| POST | `/api/public/applications` | Postulación pública |
| GET | `/api/cvs/{id}` | Descarga autorizada de CV |
| POST | `/api/ai/analyze` | Análisis asistido |

OpenAPI JSON: `http://localhost:8080/v3/api-docs`.

## Pruebas del backend

```powershell
cd backend
.\mvnw.cmd clean verify
```

En Linux/macOS: `./mvnw clean verify`.

Reporte JaCoCo: `backend/target/site/jacoco/index.html`.

### Cobertura de pruebas

| Métrica | Resultado documentado | Objetivo |
|---|---:|---:|
| Instrucciones del backend (JaCoCo) | **96 %** | **100 %** |

El resultado corresponde al informe histórico del proyecto. El objetivo del 100 % está pendiente de verificación mediante una nueva ejecución. JaCoCo valida el umbral configurado del 85 % durante `verify`.

## Estructura del proyecto

```text
Project_AquaSelect/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
├── backend/
│   ├── src/main/java/cl/aquachile/aquaselect/
│   │   ├── api/
│   │   ├── config/
│   │   ├── domain/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   ├── src/main/resources/
│   ├── src/test/
│   └── pom.xml
├── supabase/migrations/
├── docs/
├── .env.example
└── docker-compose.yml
```

## Portal público de empleos

El portal `/empleos` muestra únicamente vacantes publicadas. Desde `/postular/:id`, el candidato puede enviar su información, RUT chileno y CV PDF de hasta 5 MB. El backend registra o reutiliza el candidato y genera una solicitud asociada a la vacante. Los CV se almacenan en un bucket privado y su acceso se controla desde la API.

## Integraciones externas

- **Groq:** análisis orientativo de CV, resumen y apoyo a entrevistas. No sustituye la decisión del profesional. 
- **Resend:** envío de avisos por correo cuando se configura el servicio y un remitente autorizado.
- **Supabase:** base de datos PostgreSQL y almacenamiento privado de documentos.

## Seguridad

- Contraseñas protegidas con BCrypt y sesiones mediante JWT.
- Autorización por rol y responsable de solicitud.
- Validación de archivos PDF y límite de tamaño.
- Credenciales privilegiadas únicamente en el backend; nunca en variables `VITE_` ni en Git.
- CORS configurable. Para producción, configurar HTTPS y revisar permisos, secretos y políticas de tratamiento de datos personales.

## Documentación adicional

- [Manual de usuario](docs/MANUAL_USUARIO_AQUASELECT.md)
- [Arquitectura técnica](docs/ARQUITECTURA_TECNICA.md)

## Integrantes

| Nombre | GitHub |
|---|---|
| Sebastián Barros | [@sebarros](https://github.com/sebarros) |
| Sebastián Mansilla | [@seba-l1g](https://github.com/seba-l1g) |
| Alonso Contreras | [@thealonsiiniix](https://github.com/thealonsiiniix) |

---
<p align="center">AquaSelect · Full Stack II</p>
