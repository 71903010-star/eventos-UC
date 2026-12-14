# EventosUC – Gestión de eventos académicos

Aplicación web en **React** para gestionar conferencias, talleres, seminarios y congresos de la universidad, registrar a estudiantes y docentes, e inscribirlos en los eventos.

Proyecto final del curso **Desarrollo de Aplicaciones Web** — Autora: **Silvana Fernández Guillén**.

## Tecnologías

| Uso | Tecnología |
|---|---|
| Interfaz | React 19 + Vite |
| Navegación | React Router |
| Diseño UI | Material UI (MUI) |
| Consumo de API REST | Axios |
| API REST simulada | json-server (archivo `db.json`) |
| Pruebas | Jest + React Testing Library |
| Control de versiones | Git y GitHub |

## Funcionalidades

**Eventos:** registrar, visualizar, buscar (texto, tipo y modalidad), actualizar y eliminar.
**Participantes:** registrar, buscar y editar (valida DNI y correo duplicados).
**Inscripciones:** inscribir participantes en eventos y consultar inscritos. Controla cupos, evita inscripciones duplicadas y respeta el público objetivo (estudiantes o docentes).

## Cómo ejecutar

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run inicio        # levanta la API (puerto 3001) y la app (puerto 5173) a la vez
```

O en dos terminales:

```bash
npm run api           # API REST en http://localhost:3001
npm run dev           # App en http://localhost:5173
```

## Pruebas

```bash
npm test              # ejecuta todas las pruebas
npm run test:cobertura   # pruebas + reporte de cobertura (carpeta coverage/)
```

| Tipo | Carpeta | Qué prueba |
|---|---|---|
| Unitarias | `src/__tests__/unitarias` | Validaciones, formato, servicios y manejo de errores |
| Componentes | `src/__tests__/componentes` | Cada componente reutilizable por separado |
| Integración | `src/__tests__/integracion` | Página + hook + servicio + cliente Axios con API simulada |
| Funcionales | `src/__tests__/funcionales` | Flujos completos del usuario en toda la aplicación |

## Estructura

```
src/
  api/            cliente.js (instancia de Axios + interceptor de errores)
  services/       eventosService, participantesService, inscripcionesService
  hooks/          useDatos (carga/errores), useDebounce (búsqueda)
  context/        NotificacionContext (mensajes de éxito y error)
  components/
    comunes/      Cargando, MensajeError, EstadoVacio, DialogoConfirmacion, CampoBusqueda, EncabezadoPagina
    layout/       BarraNavegacion, Plantilla
    eventos/      TarjetaEvento, ListaEventos, FiltrosEventos, FormularioEvento, BarraCupos, ChipTipoEvento
    participantes/FormularioParticipante, TablaParticipantes
    inscripciones/FormularioInscripcion, TablaInscritos
  pages/          Inicio, Eventos, EventoDetalle, EventoForm, Participantes, ParticipanteForm, NoEncontrado
  utils/          validaciones.js, formato.js
  __tests__/      pruebas
db.json           datos de la API simulada
```

## Endpoints de la API (json-server)

| Método | Ruta | Uso |
|---|---|---|
| GET | `/eventos?q=&tipo=&modalidad=` | Listar y buscar eventos |
| GET | `/eventos/:id` | Detalle de un evento |
| POST | `/eventos` | Registrar evento |
| PUT | `/eventos/:id` | Actualizar evento |
| DELETE | `/eventos/:id` | Eliminar evento |
| GET / POST / PUT | `/participantes` | Listar, buscar, registrar y editar participantes |
| GET | `/inscripciones?eventoId=:id&_expand=participante` | Consultar inscritos |
| POST / DELETE | `/inscripciones` | Inscribir o cancelar inscripción |
