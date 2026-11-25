# Arquitectura técnica AquaSelect

## Componentes

```text
Navegador
   | HTTPS
   v
frontend/ (React + Vite + Bootstrap)
   | REST + JWT
   v
backend/ (Spring Boot monolítico)
   |-- AuthController / JwtFilter / SecurityConfig
   |-- CandidateController
   |-- ApplicationController
   |-- VacancyController
   |-- CvController
   |-- AiController (Groq)
   |-- PublicApplicationController
   |
   +---- Supabase PostgreSQL (usuarios, candidatos, vacantes, postulaciones, metadatos CV)
   +---- Supabase Storage privado (CV PDF)
   +---- Groq API (análisis de CV con datos ficticios)
   +---- Resend API (notificaciones, opcional)
```

## Relaciones y persistencia

- `AppUser`: credenciales BCrypt, correo único, rol y estado activo.
- `Candidate`: datos de contacto y perfil.
- `Vacancy`: cargo, área/familia, ubicación, modalidad, jornada, contrato, salario, cupos, descripción, responsabilidades, requisitos, beneficios, estado y fecha de publicación.
- `ApplicationRecord`: relación obligatoria con candidato y opcional con vacante; conserva estado, responsable, fechas, observaciones y resultado de evaluación.
- `CvDocument`: relación con candidato y postulación; contiene clave interna de Storage, nombre original, tipo, tamaño y fecha de carga. El PDF binario permanece en el bucket privado, no en el frontend.

La conexión a PostgreSQL se realiza desde Spring Boot mediante JDBC/JPA. Supabase Storage se consume desde el backend mediante REST y la clave privilegiada permanece exclusivamente en variables de entorno del servidor.

## Seguridad

- JWT firmado con HS256 mediante una clave de entorno de al menos 32 bytes.
- Contraseñas BCrypt.
- API stateless; el token se conserva en `sessionStorage` durante la sesión de pestaña.
- Roles `ANALISTA` y `EVALUADOR`; los permisos se verifican en Spring Security y por responsable de solicitud.
- La descarga de CV permite al analista y al evaluador asignado; el resto recibe 403.
- Validación de PDF por firma del contenido y límite de 5 MB.
- El archivo se almacena con UUID en una ruta privada, evitando publicarlo como recurso estático.
- CORS limitado a orígenes configurados.

## API REST y Swagger

Swagger UI: `http://localhost:8080/swagger-ui/index.html`
OpenAPI JSON: `http://localhost:8080/v3/api-docs`

| Método | Endpoint | Permiso |
|---|---|---|
| POST | `/api/auth/login` | público |
| GET | `/api/auth/me` | autenticado |
| GET/POST | `/api/candidates` | autenticado / analista |
| PUT/DELETE | `/api/candidates/{id}` | analista |
| GET | `/api/applications` | autenticado; filtrado por rol |
| POST | `/api/applications` | analista |
| PUT | `/api/applications/{id}` | analista o evaluador asignado |
| DELETE | `/api/applications/{id}` | analista |
| GET | `/api/vacancies/public` | público |
| CRUD | `/api/vacancies` | analista |
| POST | `/api/public/applications` | público |
| POST | `/api/cvs` | analista |
| GET | `/api/cvs/{id}` | analista o evaluador responsable |
| POST | `/api/ai/analyze` | usuario autenticado |
| GET | `/api/users/evaluators` | analista |
| GET | `/api/health` | público |

## Integración de IA

El backend extrae texto de un PDF con Apache PDFBox y solicita a Groq un resumen, comparación orientativa con los requisitos y preguntas para entrevista. La respuesta es apoyo al evaluador; no realiza selección, descarte ni decisiones automáticas. Para la demostración se deben usar únicamente CV ficticios y sin datos personales reales, ya que el contenido se procesa mediante un proveedor externo.

## Migraciones y puesta en marcha

1. Copiar `.env.example` a `.env` y completar las variables en el entorno local; nunca versionar `.env`.
2. Configurar el bucket privado `aquaselect-cvs` en Supabase Storage.
3. Ejecutar las migraciones de `supabase/migrations/` en Supabase SQL Editor.
4. Iniciar el backend desde la raíz con `./backend/run-local.sh` (Git Bash) o `./backend/run-local.ps1` (PowerShell).
5. Iniciar el frontend desde `frontend/` con `npm ci` y `npm run dev`.
6. Para despliegue, configurar HTTPS, CORS, secretos y `DDL_AUTO=validate` después de comprobar que el esquema está sincronizado.

La migración `202611250001_add_cupos_to_vacancies.sql` agrega el campo de cupos de forma no destructiva. No recrea ni elimina los registros existentes.
