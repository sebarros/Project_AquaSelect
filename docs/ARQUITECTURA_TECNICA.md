# Arquitectura técnica AquaSelect

## Componentes

```text
Navegador
   | HTTPS
   v
frontend/ (React + Vite)
   | API + JWT
   v
backend/ (Spring Boot)
   |-- AuthController / JwtFilter / SecurityConfig
   |-- CandidateController
   |-- ApplicationController
   |-- VacancyController
   |-- CvController
   |-- AiController (Groq)
   |-- PublicApplicationController
   |
   +---- PostgreSQL (usuarios, candidatos, vacantes, postulaciones, metadatos CV)
   |
   +---- Supabase Storage privado (PDF con UUID)
   |
   +---- Groq API (opcional)
   +---- Resend API (opcional)
```

## Relaciones persistentes

- `AppUser`: credenciales BCrypt, correo único, rol y estado activo.
- `Candidate`: datos de contacto y perfil.
- `Vacancy`: publicación y listas de responsabilidades, requisitos y beneficios.
- `ApplicationRecord`: relación obligatoria con candidato y opcional con vacante; conserva estado, responsable, fechas y resultado de evaluación.
- `CvDocument`: relación obligatoria con candidato y opcional/única con postulación; contiene clave interna, nombre original, tipo, tamaño y fecha de carga. El binario no se publica como recurso estático.

## Seguridad

- JWT firmado con HS256 mediante una clave de entorno de al menos 32 bytes.
- Contraseñas BCrypt.
- API stateless; token almacenado en `sessionStorage` durante la sesión de pestaña.
- Roles `ANALISTA` y `EVALUADOR`; validación en Spring Security y autorización por responsable.
- El endpoint de descarga CV verifica asignación para evaluadores.
- El archivo se almacena con UUID, evitando rutas basadas en nombre de usuario/archivo.
- CORS limitado a orígenes configurados.

## Endpoints principales

| Método | Endpoint | Permiso |
|---|---|---|
| POST | `/api/auth/login` | público |
| GET | `/api/auth/me` | autenticado |
| GET/POST | `/api/candidates` | autenticado / analista |
| PUT/DELETE | `/api/candidates/{id}` | analista |
| GET/POST | `/api/applications` | autenticado / analista |
| PUT | `/api/applications/{id}` | analista o evaluador asignado |
| DELETE | `/api/applications/{id}` | analista |
| GET | `/api/vacancies/public` | público |
| CRUD | `/api/vacancies` | analista |
| POST | `/api/public/applications` | público |
| POST | `/api/cvs` | analista |
| GET | `/api/cvs/{id}` | autenticado y autorizado |
| POST | `/api/ai/analyze` | autenticado |
| GET | `/api/users/evaluators` | analista |

## Observaciones de despliegue

1. Configurar secretos fuera del repositorio.
2. Usar HTTPS y restringir `CORS_ORIGINS`.
3. Los datos de demostración se incorporan mediante el SQL idempotente `supabase/migrations/202611240001_seed_demo_data.sql`; para cambios de esquema productivos, versionar migraciones y pasar `DDL_AUTO=validate`.
4. Respaldar PostgreSQL y el volumen de CV coordinadamente.
5. Aplicar política de retención y antivirus a los CV.
6. Mantener la clave Groq y Resend únicamente en backend.
