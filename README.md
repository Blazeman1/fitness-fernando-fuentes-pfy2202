# Pulso — Seguimiento de entrenamientos con React, Jest, RTL, MSW, Cypress y ESLint

Actividad sumativa · **Desarrollo Frontend II (PFY2202)** · Experiencia 3, Semana 8 — Forma B (aplicación de fitness)

**Autor:** Fernando Fuentes Allende — Duoc UC

**Pulso** es una aplicación web para seguir entrenamientos. La persona explora los entrenamientos disponibles, abre el detalle de cada uno (ejercicios, repeticiones y calorías), los agrega a los días de su **plan semanal** y marca cada sesión cuando la completa.

| Capa | Herramientas | Resultado |
|---|---|---|
| Aplicación | React 19 + React Router 7 + Apollo Client 4 + Tailwind CSS (Vite) | Listado, detalle y plan semanal con progreso, persistente en el navegador |
| Backend simulado | **MSW**: API **REST** (entrenamientos) y API **GraphQL** (ejercicios, repeticiones y calorías) | Mismas respuestas en la app, en Jest y en Cypress |
| Pruebas unitarias e integradas | **Jest** + **React Testing Library** + **MSW** | **142 pruebas** en 14 archivos · cobertura **99,08 %** de sentencias, **97,63 %** de funciones y **99,77 %** de líneas |
| Pruebas end-to-end | **Cypress** + Testing Library para Cypress | **9 pruebas E2E** en 5 archivos, sobre los flujos principales |
| Linting | **ESLint** (React, hooks, Cypress y **reglas propias**) + **Prettier** | Corrección automática al guardar en VS Code; revisado en cada push |

## Puesta en marcha

Requisitos: Node 20 o superior (probado con Node 22 y 24).

```bash
npm install
npm start               # http://localhost:5173 (la API simulada arranca sola)
```

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas de Jest + RTL + MSW |
| `npm test -- --coverage` o `npm run test:coverage` | Lo mismo, con informe de cobertura (`coverage/index.html`) |
| `npm run cy:open` | Abre Cypress (con `npm start` corriendo en otra terminal) |
| `npm run test:e2e` | Levanta la app, corre las 9 pruebas de Cypress sin ventanas y la detiene |
| `npm run lint` / `npm run lint:fix` | Revisa el código con ESLint / corrige lo que se puede corregir solo |
| `npm run format` / `npm run format:check` | Da formato con Prettier / revisa el formato |
| `npm run verificar` | Todo lo anterior, en orden (lo mismo que GitHub Actions) |

## Requisitos de la actividad

| Requisito | Implementación |
|---|---|
| App de entrenamientos (HTML, JS, CSS, React) donde los usuarios registren y sigan planes de ejercicio | **Pulso**: cada entrenamiento se registra en un día del plan semanal; el plan muestra el avance de la semana, los minutos y las calorías, y se conserva al recargar |
| **REST** simulado con MSW: lista de entrenamientos con **título, duración y categoría** | `GET /api/entrenamientos` (12 entrenamientos en 5 categorías: Cardio, Fuerza, HIIT, Core y Flexibilidad) y `GET /api/entrenamientos/:id` (ficha, o 404) |
| **GraphQL** simulado con MSW: **ejercicios, repeticiones y calorías** de cada entrenamiento | Consulta `DetalleEntrenamiento` (ejercicios con series, repeticiones o tiempo, descanso y calorías; equipamiento y totales) y `ResumenPlan` (calorías de varios entrenamientos en una sola petición) |
| Interfaz que liste los entrenamientos y muestre el detalle de cada uno | `/` (listado con filtros, búsqueda y orden) y `/entrenamientos/:id` (ficha REST + ejercicios GraphQL) |
| Pruebas con **Jest** y **React Testing Library** | 142 pruebas: funciones puras, hooks, contexto, componentes y la app completa recorrida como un usuario |
| **MSW** con respuestas mock de **todas** las integraciones con el backend | `msw/node` en Jest (`jest/servidor.js`) y el Service Worker de MSW en la app y en Cypress, con los **mismos** handlers (`src/mocks/handlers.js`). `onUnhandledRequest: 'error'`: una petición sin handler hace fallar la prueba |
| Cobertura de al menos **70 %** en Stmts, Funcs y Lines | **99,08 % · 97,63 % · 99,77 %**. `jest.config.js` exige un mínimo de 90 % |
| **Cypress** con al menos **4** pruebas E2E que simulen acciones del usuario | **9** pruebas en 5 archivos (tabla más abajo) |
| Repositorio `fitness-nombre-apellido-siglaCurso` | `fitness-fernando-fuentes-pfy2202` |

## Rúbrica y cómo se cumple

| # | Criterio | Implementación |
|---|---|---|
| 1 | **El frontend funciona y cubre todos los requisitos** (20 pts) | Listado (REST) con filtros por categoría y nivel guardados en la URL, búsqueda sin tildes y 5 órdenes; detalle con ejercicios, repeticiones, descanso, calorías y equipamiento (GraphQL); plan semanal por día con casillas de completado, barra de progreso, minutos y calorías (GraphQL), persistencia en `localStorage`. Estados de carga, vacío y error en cada vista (con *Reintentar*), página 404, diseño adaptable a teléfono y accesible (roles, etiquetas, foco). |
| 2 | **Jest** (10 pts) | Configurado para Vite (`jest.config.js`, `babel.config.cjs`, carpeta `jest/`). Usa `jest.fn`, `spyOn`, `jest.mock`, temporizadores falsos (`useFakeTimers`), módulos aislados (`isolateModules`), casos parametrizados (`it.each`) y un umbral de cobertura que hace fallar la ejecución. |
| 3 | **RTL para interacciones y flujos de datos en componentes complejos** (10 pts) | Las pruebas montan la app completa (rutas + Apollo + contexto del plan) y la recorren con `userEvent`, buscando por rol y nombre accesible: filtros combinados que viajan por la URL, agregar al plan desde la ficha y verlo en *Mi plan*, marcar completadas y ver cambiar el progreso y el contador del menú, fallas de REST o de GraphQL y su recuperación. Además, `MockedProvider` de Apollo para respuestas GraphQL hechas a medida. |
| 4 | **Cobertura ≥ 90 % con pruebas organizadas y documentadas** (25 pts) | **99,08 / 97,63 / 99,77 %**. Cada archivo de pruebas vive junto al código que prueba, con un comentario que explica qué cubre; utilidades compartidas en `jest/utilidades.jsx` (montar la app, guardar un plan, sesiones de ejemplo). Tabla de cobertura más abajo. |
| 5 | **Cypress configurado, con pruebas E2E de los casos comunes** (10 pts) | `cypress.config.js` (`baseUrl`, `scrollBehavior`, tiempos, reintento en CI), Testing Library para Cypress, comandos propios y reglas de ESLint para Cypress. Corre en GitHub Actions en cada push. |
| 6 | **4 pruebas E2E que cubren los flujos principales** (25 pts) | 9 pruebas: explorar y filtrar (REST), ver el detalle (GraphQL), armar y seguir el plan semanal (con recarga), errores del servidor y rutas inexistentes, y el recorrido completo en un teléfono. |

## Arquitectura

```
src/
├── api/            rest.js (fetch + reintentos), graphql.js (Apollo + consultas), errores.js, transporte.js (tiempo máximo)
├── mocks/          handlers.js (MSW: REST + GraphQL), esquema.js (esquema GraphQL), datos.js, simulador.js, memoria.js
├── context/        PlanContext.jsx (plan semanal: useState + localStorage)
├── hooks/          useApi.js (useState + useEffect, caché), useEntrenamientos.js, useTitulo.js
├── pages/          Inicio, DetalleEntrenamiento, MiPlan, NoEncontrado
├── components/     entrenamientos/ (tarjeta, ejercicios, agregar al plan), layout/, ui/
└── utils/          formato.js, plan.js (reglas del plan: funciones puras)
```

**Quién entrega qué.** La API REST entrega lo necesario para listar (título, duración, categoría, nivel y resumen) y la ficha (descripción y objetivo). Los ejercicios, repeticiones y calorías **solo** los entrega GraphQL, que permite pedir exactamente los campos necesarios: la ficha pide el detalle completo, mientras que *Mi plan* pide solo `caloriasTotales` de todos sus entrenamientos en **una** petición (`detallesEntrenamientos(ids: [...])`).

**Simulador de API.** El panel de la esquina inferior derecha cambia cómo responde el servidor simulado (normal, lento, intermitente, error 500, sin conexión). Sirve para ver los estados de error en la app y lo usan las pruebas E2E.

## Pruebas con Jest, React Testing Library y MSW

```bash
npm test -- --coverage
```

| Archivo | Qué prueba |
|---|---|
| `src/api/api.test.js` | Integración con las dos APIs simuladas: forma de cada respuesta, 404, reintentos ante 503, error 500, sin conexión, caché de Apollo, campos a pedido en GraphQL |
| `src/api/bordes.test.js`, `transporte.test.js` | Casos borde: respuesta que no es JSON, 4xx sin cuerpo, tiempo agotado, cancelación, paso automático al modo en memoria |
| `src/mocks/mocks.test.js` | Backend simulado: escenarios del simulador, API en memoria, esquema GraphQL, coherencia de los datos (calorías y series) |
| `src/utils/utils.test.js` | Funciones puras: formato de duraciones y números, descripción de ejercicios, resumen y agrupación del plan, día de la semana |
| `src/hooks/hooks.test.jsx` | `useApi` / `useEntrenamientos` (carga, caché, peticiones compartidas, error y reintento) y `useTitulo` |
| `src/context/PlanContext.test.jsx` | Reglas del plan (no repetir un entrenamiento el mismo día), completar, quitar, reiniciar, vaciar, persistencia, datos corruptos, aviso con temporizador |
| `src/pages/Inicio.test.jsx` | Listado: esqueleto de carga, filtros combinados y en la URL, búsqueda, 5 órdenes, sin resultados, error 500 con *Reintentar*, sin conexión |
| `src/pages/DetalleEntrenamiento.test.jsx` | Ficha REST + ejercicios GraphQL, agregar al plan, 404, caída solo de GraphQL; con **`MockedProvider`**: entrenamiento sin equipamiento y error de red |
| `src/pages/MiPlan.test.jsx` | Plan vacío, agrupación por día, calorías por GraphQL (una sola consulta), completar y progreso, quitar, vaciar, error de GraphQL con *Reintentar* |
| `src/components/**`, `src/App.test.jsx`, `src/main.test.jsx` | Componentes de la interfaz, estructura de la página, menú con contador, rutas y arranque de la app (con y sin Service Worker) |

### Cobertura

```
Statements   : 99.08% ( 539/544 )
Branches     : 96.27% ( 310/322 )
Functions    : 97.63% ( 206/211 )
Lines        : 99.77% ( 445/446 )
Test Suites: 14 passed, 14 total
Tests:       142 passed, 142 total
```

### Cómo se usa MSW en las pruebas

- `jest/servidor.js` crea `setupServer(...handlers)` con los **mismos** handlers que usa el navegador.
- `jest/setupTests.js` lo inicia antes de las pruebas, quita la latencia simulada y, después de cada prueba, restablece los handlers, el escenario del simulador, la caché y el almacenamiento del navegador.
- Para un caso puntual, la prueba reemplaza un handler con `servidor.use(...)`: por ejemplo, que **solo** GraphQL responda 502 mientras REST sigue funcionando, o que `ResumenPlan` devuelva un error GraphQL.

## Pruebas E2E con Cypress

### Cómo ejecutarlas

Con dos terminales, como en la guía:

```bash
npm start           # terminal 1: la app en http://localhost:5173 (con MSW)
npm run cy:open     # terminal 2: Cypress → E2E Testing → elegir navegador → elegir un archivo
```

O en un solo comando, sin ventanas:

```bash
npm run test:e2e    # levanta la app en 127.0.0.1:5173, corre `cypress run` y la detiene
```

### Las pruebas

| Archivo (`cypress/e2e/`) | Prueba | Acciones del usuario |
|---|---|---|
| `01-explorar-entrenamientos.cy.js` | Lista cada entrenamiento con su título, duración y categoría | Abre la app y ve los 12 entrenamientos de la API REST |
| | Filtra por categoría y nivel (en la URL), busca, ordena y limpia | Elige "Fuerza" y "Principiante", recarga (el filtro sigue), busca sin resultados y pulsa "Limpiar filtros", busca "ESPALDA", ordena por duración |
| `02-detalle-entrenamiento.cy.js` | Abre la ficha con ejercicios, repeticiones y calorías | Entra a "Fuerza: tren superior": ve 5 ejercicios (4 × 10 rep., 45 kcal...), 170 kcal en total y el equipamiento; vuelve por la miga de pan |
| | Los ejercicios por tiempo muestran series por duración | En "Carrera por intervalos" ve "6 × 1 min" y 300 kcal en total |
| `03-plan-semanal.cy.js` | Agrega entrenamientos a distintos días y suma tiempo y calorías | Agrega yoga el lunes y HIIT el miércoles; en *Mi plan* ve ambos días, 45 min y 255 kcal |
| | Marca completadas, conserva el avance al recargar, quita y vacía | Completa una sesión (33 %, 50 kcal quemadas), recarga (sigue marcada), quita otra (50 %), reinicia la semana y vacía el plan |
| `04-errores-y-navegacion.cy.js` | Mensaje claro si el servidor falla y recuperación al reintentar | En el simulador elige "Error 500", abre un entrenamiento y ve "El servidor tuvo un problema"; vuelve a "Normal" y pulsa *Reintentar* (ficha y ejercicios) |
| | Entrenamiento inexistente y ruta desconocida | Abre `/entrenamientos/maraton-lunar` (404 de la API) y una ruta que no existe; vuelve con "Ver entrenamientos" |
| `05-telefono.cy.js` | El recorrido completo en un teléfono, sin desbordes | En pantalla de iPhone X: filtra, abre un entrenamiento, lo agrega el domingo y lo completa (100 %) |

### Cómo están construidas

- **MSW también en Cypress.** La app que abre Cypress es la misma de `npm start`: sus peticiones las responde el Service Worker de MSW, por lo que los datos son predecibles (12 entrenamientos, totales de calorías exactos).
- **Consultas como un usuario.** `@testing-library/cypress` agrega `cy.findByRole`, `cy.findByLabelText` y `cy.findByText`, las mismas consultas de React Testing Library.
- **Comandos propios** (`cypress/support/commands.js`): `elegirEscenario`, `agregarAlPlan`, `progresoEs` y `sinDesbordeHorizontal`.
- **Sin esperas fijas.** No hay `cy.wait(ms)`: Cypress reintenta cada consulta hasta que se cumple (máximo 10 s). La regla `cypress/no-unnecessary-waiting` lo vigila.

### Error encontrado al preparar las pruebas E2E

Al recorrer los flujos con recargas seguidas (visitar una página y recargarla antes de 1,5 s), la app caía sin motivo en el **modo en memoria** de la API simulada. La protección contra el ciclo de recargas de MSW en Firefox (`src/main.jsx`) contaba cualquier carga rápida como una recarga de MSW. Ahora solo cuentan las **recargas** (no la navegación normal) y se necesitan **dos** seguidas para cortar el ciclo. Quedó cubierto por pruebas nuevas en `src/main.test.jsx` (recarga, navegación normal y almacenamiento bloqueado).

## Linting: ESLint y Prettier

### Configuración (`eslint.config.js`)

- **Reglas recomendadas** de JavaScript, de los hooks de React (`rules-of-hooks`, `exhaustive-deps`) y de React Refresh.
- **Reglas de Cypress** (`eslint-plugin-cypress`) solo en `cypress/`: conoce `cy` y `Cypress` y prohíbe, por ejemplo, esperas fijas y encadenar comandos después de una acción.
- **Globals de Jest** solo en los archivos de prueba, y de Node solo en los archivos de configuración.
- **`eslint-config-prettier`** al final: ESLint revisa la calidad del código y Prettier su formato, sin contradecirse.

### Reglas propias del proyecto

Como en el ejemplo de la guía (`capitalized-comments`), el proyecto agrega acuerdos de equipo:

| Regla | Para qué |
|---|---|
| `capitalized-comments` | Comentarios que empiezan con mayúscula (salvo los que empiezan con un nombre de herramienta o de código) |
| `eqeqeq` (con `null: 'ignore'`) | Siempre `===`; se permite `x == null` para cubrir `null` y `undefined` a la vez |
| `no-var`, `prefer-const` | Variables con `let` o `const`, y `const` si no se reasignan |
| `object-shorthand`, `prefer-template` | `{ id }` en vez de `{ id: id }`; plantillas en vez de concatenar textos |
| `no-else-return`, `curly` | Menos anidación; llaves en los `if` de varias líneas |
| `no-param-reassign` | No modificar los parámetros de una función |
| `no-console` (aviso) | Sin `console.log` olvidados; se permiten `console.warn` y `console.error` |

### Corrección automática al guardar

`.vscode/settings.json` (incluido en el repositorio, como pide la guía) hace que VS Code corrija con ESLint y dé formato con Prettier cada vez que se guarda un archivo:

```json
{
  "editor.codeActionsOnSave": { "source.fixAll.eslint": "always" },
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "eslint.validate": ["javascript", "javascriptreact"]
}
```

`.vscode/extensions.json` recomienda las extensiones de ESLint, Prettier y Tailwind al abrir el proyecto. En IntelliJ IDEA / WebStorm, lo equivalente está en *Settings → Languages & Frameworks → JavaScript → Code Quality Tools → ESLint* (marcar *Automatic ESLint configuration* y *Run eslint --fix on save*) y en *… → Prettier* (*Run on save*).

### Linting en un proyecto colaborativo

- **Mismas reglas para todos**: la configuración está en el repositorio, no en el editor de cada persona.
- **Revisión automática**: GitHub Actions corre `npm run lint` y `npm run format:check` en cada push y en cada pull request; un error de lint deja el flujo en rojo antes de revisar o integrar el cambio.
- **Menos discusiones de estilo en las revisiones**: Prettier decide el formato y ESLint corrige solo lo que puede, así la revisión se centra en la lógica.

## Integración continua (GitHub Actions)

`.github/workflows/pruebas.yml` ("Calidad") corre en cada push a `main` y en cada pull request:

1. `npm ci`
2. ESLint y Prettier
3. Jest con cobertura (falla si baja del 90 %), y sube el informe como artefacto
4. Cypress en Chrome (`npm run test:e2e:ci`), y sube capturas si algo falla
