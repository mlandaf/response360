# Response360

Plataforma centralizada de gestión de reclamos para PYMEs. Prototipo 100% funcional sin backend — toda la persistencia se maneja con `localStorage`.

**[Demo en vivo →](https://mlandaf.github.io/response360/)**

## Stack

- **Vite** + **React 19** + **TypeScript**
- **React Router v7** — enrutamiento SPA (`HashRouter` en producción para compatibilidad con GitHub Pages)
- **Context + useReducer** — estado global (auth y casos)
- **Tailwind CSS v4** — estilos utilitarios
- **localStorage** — persistencia simulada

## Inicio rápido

```bash
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

### Credenciales de demo

| Usuario | Contraseña |
|---------|------------|
| `admin` | `admin123` |

## Rutas

| Ruta | Descripción |
|------|-------------|
| `/login` | Inicio de sesión |
| `/dashboard` | Panel principal con resumen, filtros y tabla de casos |
| `/new` | Formulario de registro de nuevo reclamo |
| `/case/:id` | Detalle del caso + historial de cambios (timeline) |
| `/settings` | Gestión de responsables + reset de datos |

## Estructura del proyecto

```
src/
├── types/index.ts                  # Case, CaseStatus, Channel, HistoryEvent, UserSession
├── utils/
│   ├── formatters.ts               # formatDate, generateId, todayISO
│   └── seed.ts                     # Generador de datos de ejemplo (60 reclamos)
├── components/
│   ├── Layout.tsx                  # Header + nav + Outlet
│   ├── ProtectedRoute.tsx          # Redirige a /login si no hay sesión
│   ├── Toast.tsx                   # Notificación flotante con auto-dismiss
│   ├── StatusBadge.tsx             # Badge de color por estado
│   └── EmptyState.tsx              # Placeholder para listas vacías
├── features/
│   ├── auth/
│   │   ├── authService.ts          # Login/logout en localStorage
│   │   ├── AuthContext.tsx          # Context + useReducer para sesión
│   │   └── LoginPage.tsx           # Pantalla de login
│   ├── cases/
│   │   ├── caseService.ts          # CRUD + seed abstrayendo localStorage
│   │   ├── CasesContext.tsx         # Context + useReducer para casos
│   │   ├── DashboardPage.tsx       # Panel con summary cards + filtros + tabla
│   │   ├── NewCasePage.tsx         # Formulario con validaciones
│   │   ├── CaseDetailPage.tsx      # Detalle completo + timeline
│   │   └── components/
│   │       ├── SummaryCards.tsx     # Conteo por estado + canal más frecuente
│   │       ├── CaseFilters.tsx     # Filtros: estado, responsable, fecha, búsqueda
│   │       └── CaseTable.tsx       # Tabla con acciones rápidas
│   └── settings/
│       └── SettingsPage.tsx        # CRUD de responsables + zona de peligro
└── App.tsx                         # Router + providers
```

## Funcionalidades

### Registro de reclamos
- Campos: cliente, canal (WhatsApp, Instagram, Facebook, Email, Teléfono, Presencial, Web), fecha, descripción, responsable
- ID auto-incremental formato `R-000001`
- Validaciones con mensajes claros (descripción mín. 15 caracteres)
- Estado inicial automático: **Pendiente**
- Toast de confirmación + redirección al panel

### Panel centralizado
- Summary cards: conteo por estado + total + canal más frecuente
- Tabla con columnas: ID, Cliente, Canal, Estado, Responsable, Fecha
- Filtros combinables: estado, responsable, rango de fecha (Hoy / 7d / 30d / Todo), búsqueda por texto
- Acciones rápidas: ver detalle, cambiar estado, asignar responsable

### Gestión por estados
- Estados: Pendiente → En proceso → Cerrado
- Cambio desde el panel o desde la vista de detalle
- Historial de cambios: timestamp, usuario, estado anterior/nuevo, nota opcional
- `closedAt` se registra automáticamente al cerrar

### Asignación de responsables
- Lista configurable (por defecto: María, José, Carla, Diego)
- Asignación desde dropdown en tabla o detalle
- Filtro por responsable en el panel

### Autenticación simulada
- Login con credenciales hardcodeadas
- Sesión persistida en localStorage
- Rutas protegidas con redirect a `/login`

### Datos de ejemplo
- Al primer load se generan 60 reclamos variados (distintos canales, estados, responsables, fechas)
- Se pueden reiniciar desde `/settings`

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run preview` | Preview del build |
| `npm run lint` | Lint con ESLint |

## Deploy en GitHub Pages

El deploy es automático vía **GitHub Actions** en cada push a `main`.

Workflow: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

### ¿Por qué HashRouter?

GitHub Pages sirve archivos estáticos sin un servidor que maneje rutas SPA. Con `BrowserRouter`, al refrescar en `/dashboard` el servidor busca un archivo `dashboard/index.html` que no existe → 404. `HashRouter` pone las rutas después del `#` (ej. `/#/dashboard`), que el servidor ignora y siempre sirve `index.html`. Es la solución más simple y robusta para demos estáticas.

### Pasos para habilitar

1. Ve a **Settings → Pages** en el repo `mlandaf/response360`.
2. En **Source**, selecciona **GitHub Actions**.
3. Haz push a `main` — el workflow se encarga del build y deploy.
