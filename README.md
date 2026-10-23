# AquaSelect 
<img src="docs/img/logo-aquaselect.png" alt="Logo AquaSelect" width="150" style="border-radius: 20px;">

### MVP web para la gestión de evaluaciones psicolaborales

AquaSelect es una aplicación web orientada a **centralizar y organizar el proceso de evaluación psicolaboral** dentro del área de Reclutamiento y Selección de AquaChile.

El sistema permite registrar candidatos, crear solicitudes de evaluación, consultar solicitudes asignadas y registrar información básica de las evaluaciones, facilitando el seguimiento del proceso en un solo lugar.

# Propósito

El propósito de AquaSelect es **digitalizar y facilitar el seguimiento administrativo de las evaluaciones psicolaborales**, reduciendo la dispersión de información y permitiendo consultar el avance de cada solicitud.

El flujo principal del sistema corresponde a:

**Candidato → Solicitud de evaluación → Evaluación → Actualización de estado**

De esta forma, el Analista de Reclutamiento puede registrar candidatos y generar solicitudes, mientras que el Profesional Evaluador puede revisar las solicitudes asignadas y registrar la información correspondiente a la evaluación.

# Usuarios

AquaSelect contempla dos roles principales dentro del MVP:

| Rol | Función |
| --- | --- |
| **Analista de Reclutamiento** | Registra y edita candidatos, crea solicitudes de evaluación, consulta información y utiliza filtros. |
| **Profesional Evaluador** | Consulta las solicitudes asignadas, revisa antecedentes, registra la fecha, observaciones y resultado general de la evaluación y actualiza el estado. |

El acceso por rol permite limitar las acciones disponibles según las responsabilidades definidas para cada usuario.

# Flujo de usuario

<img src="docs/img/flujo-usuario-uml.png" alt="Flujo de usuario UML" width="900" style="border-radius: 10px;">

# Pantallas principales

Las interfaces fueron definidas según las tareas necesarias para completar el flujo principal del MVP.

| Pantalla | Descripción |
| --- | --- |
| **Inicio de sesión** | Permite ingresar al sistema según el usuario y rol correspondiente. |
| **Dashboard** | Muestra un resumen general del proceso e indicadores principales. |
| **Tabla de candidatos** | Permite consultar, buscar y filtrar candidatos registrados. |
| **Registrar candidato** | Permite registrar los datos principales de un candidato ficticio. |
| **Editar candidato** | Permite modificar la información principal del candidato. |
| **Solicitudes** | Permite consultar y realizar seguimiento de las solicitudes. |
| **Crear solicitud** | Permite generar una nueva solicitud de evaluación psicolaboral. |
| **Detalle de solicitud** | Permite consultar la información consolidada de una solicitud. |
| **Mis solicitudes** | Permite al evaluador consultar las solicitudes que tiene asignadas. |
| **Evaluación psicolaboral** | Permite registrar fecha, observaciones, resultado general y estado. |
| **Indicadores** | Permite visualizar información general sobre el proceso y sus estados. |

# Funcionalidades principales

- Inicio de sesión y validación de acceso.
- Registro de candidatos.
- Edición y consulta de candidatos.
- Creación de solicitudes de evaluación.
- Asociación de candidato, cargo, fecha y responsable.
- Consulta y filtrado de solicitudes.
- Consulta de solicitudes asignadas al evaluador.
- Registro de fecha de evaluación.
- Registro de observaciones y resultado general.
- Actualización de estados.
- Visualización de indicadores generales.
- Validación de formularios y manejo de errores básicos.

# Diseño y responsividad

AquaSelect utiliza una interfaz **formal, limpia y corporativa**, basada principalmente en tonos azulados para transmitir orden y confianza.

El diseño considera:

- Interfaz responsive para computador, tablet y móvil.
- Navegación simple y clara.
- Tarjetas e indicadores para información resumida.
- Tablas para la consulta de registros.
- Formularios simples y ordenados.
- Estados visuales para facilitar el seguimiento de las solicitudes.

## Paleta de colores

| Color | HEX | Uso |
| --- | --- | --- |
| Azul principal | `#1D4ED8` | Botones y elementos destacados |
| Azul oscuro | `#0F172A` | Navegación y encabezados |
| Azul claro | `#EFF6FF` | Fondos y elementos secundarios |
| Fondo | `#F8FAFC` | Fondo general |
| Texto | `#1E293B` | Títulos y contenido principal |
| Verde | `#16A34A` | Estado finalizado |
| Amarillo | `#D97706` | Estado en proceso |
| Gris | `#64748B` | Estado pendiente y textos secundarios |

# Tecnologías

| Tecnología | Uso |
| --- | --- |
| **React** | Desarrollo de la interfaz web |
| **JavaScript** | Lógica de la aplicación |
| **React Router 7** | Navegación entre vistas (rutas, rutas protegidas por rol y parámetros `:id`) |
| **Bootstrap 5** | Diseño y responsividad |
| **Vitest + Testing Library** | Pruebas automatizadas de lógica, componentes y flujos |
| **HTML5 / CSS3** | Estructura y estilos |
| **Git** | Control de versiones |
| **GitHub** | Repositorio y colaboración |

# Estructura del proyecto

```text
AquaSelect/
├── src/
│   ├── components/   # Reutilizables: AppNavbar, Campo, Aviso, StatusBadge
│   ├── pages/        # Vistas: Login, Dashboard, Candidatos, Solicitudes, Evaluación...
│   ├── data/         # Datos ficticios iniciales (initialData.js)
│   ├── utils/        # Lógica pura: validators.js, filters.js, ids.js
│   ├── test/         # Configuración de Vitest
│   ├── App.jsx       # Estado global simulado + definición de rutas
│   └── main.jsx      # BrowserRouter + render
├── docs/
│   └── evidencia/    # Evidencia de pruebas Vitest
├── vite.config.js    # Vite + configuración de Vitest
└── package.json
```

# Ejecución

```bash
npm install
npm run dev            # servidor de desarrollo (http://localhost:5173)
npm run build          # build de producción
```

Contraseña de demostración para todos los perfiles: `1234`.

# Rutas (React Router)

| Ruta | Vista | Roles |
| --- | --- | --- |
| `/login` | Inicio de sesión | Público |
| `/` | Dashboard | Todos |
| `/candidatos`, `/candidatos/nuevo`, `/candidatos/:id/editar` | Gestión de candidatos | Analista |
| `/solicitudes`, `/solicitudes/nueva?candidato=ID` | Listado y creación de solicitudes | Analista (listado también Administrador y Jefatura, solo lectura) |
| `/solicitudes/:id` | Detalle de solicitud | Todos |
| `/solicitudes/:id/evaluacion` | Registrar evaluación | Evaluador responsable |
| `/mis-solicitudes` | Solicitudes asignadas | Evaluador |
| `/indicadores` | Indicadores | Todos |
| `/administracion` | Datos y catálogos del MVP | Administrador |
| `*` | Página no encontrada | — |

Sin sesión, cualquier ruta protegida redirige a `/login`; con sesión pero sin el rol requerido, redirige al inicio.

# Pruebas automatizadas (Vitest)

```bash
npm test               # ejecuta todas las pruebas una vez
npm run test:watch     # modo observador
npm run test:coverage  # con reporte de cobertura
```

Resultado actual: **6 archivos de prueba, 45 pruebas, todas aprobadas**. El detalle de escenarios y cobertura está en [`docs/evidencia/pruebas-vitest.md`](docs/evidencia/pruebas-vitest.md).

# Alcance del MVP (datos simulados)

- Los datos son **ficticios y se mantienen solo en memoria**: al recargar la página se restauran. Cada operación de guardado lo informa con un aviso en pantalla.
- **Pendiente para la etapa Full Stack:** backend monolítico, base de datos, autenticación real y persistencia.
