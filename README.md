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
| **Bootstrap 5** | Diseño y responsividad |
| **HTML5 / CSS3** | Estructura y estilos |
| **Git** | Control de versiones |
| **GitHub** | Repositorio y colaboración |

# Estructura del proyecto

```text
AquaSelect/
├── src/
│   ├── components/
│   ├── pages/
│   └── ...
├── docs/
├── package.json
├── package-lock.json
├── index.html
├── .gitignore
└── README.md
```

**AquaSelect — Gestión y trazabilidad para evaluaciones psicolaborales.**