# Plan de pruebas y evidencia de ejecución — RutaSegura

**Fecha de consolidación:** 14-12-2026  
**Commit de referencia informado:** `77a320d79ffaeff8e332e9d90e2c53b336a62730`  
**Alcance:** backend y aplicación frontend de RutaSegura.  

---

## 1. Objetivo

Establecer el proceso de verificación y validación de RutaSegura, identificando las funcionalidades que se prueban, los niveles de prueba, las herramientas utilizadas, los criterios de entrada y salida, y los resultados obtenidos.

El plan contempla pruebas unitarias, pruebas de integración y componentes, casos negativos, un flujo manual de extremo a extremo en dispositivo móvil y validaciones de aceptación correspondientes a los tres sprints del proyecto. También documenta la cobertura de código, los defectos identificados y las limitaciones de las pruebas realizadas.

## 2. Alcance

### 2.1. Funcionalidades incluidas

Las pruebas consideran las siguientes áreas del sistema:

- Consulta y procesamiento de registros delictuales desde Supabase.
- Cálculo del riesgo temporal e histórico y clasificación de zonas.
- Agrupación y representación de delitos individuales y zonas de riesgo.
- Clasificación de infraestructura peatonal y asociación del riesgo a segmentos y aristas.
- Obtención y consulta de la red peatonal mediante BBOX.
- Funcionamiento de la caché y su tiempo de expiración (TTL).
- Construcción del grafo peatonal y cálculo de rutas mediante Dijkstra, A*, MinHeap y Yen.
- Perfiles de navegación y generación y filtrado de rutas alternativas.
- Validación de origen, destino y rangos horarios.
- Endpoints de salud, delitos, geografía, rutas y alternativas.
- Construcción de contexto e interpretación de alternativas mediante el servicio de IA.
- Visualización de delitos, concentración, zonas de riesgo y rutas.
- Selección manual de ubicaciones y obtención de ubicación GPS.
- Presentación de resultados, métricas, estados de carga y errores en la aplicación móvil.

### 2.2. Exclusiones y limitaciones del alcance

No se incluyen en este plan las pruebas de carga y rendimiento ni los escaneos formales de seguridad. Estas verificaciones corresponden al artefacto A6 y no se consideran demostradas por las pruebas funcionales de Jest.

No se dispone de una suite E2E automatizada. El flujo completo de consulta de rutas se contempla como una validación manual realizada en un dispositivo móvil.

Aunque el repositorio conserva componentes y pruebas de compatibilidad web, la entrega del MVP de Hito 3 corresponde a la aplicación móvil. Las pruebas de componentes web se consideran verificaciones complementarias del código existente y no una validación de una versión web como producto de entrega.

Cuando una prueba utiliza mocks o fixtures, valida el comportamiento del código bajo esas condiciones controladas y no la disponibilidad permanente de servicios externos en producción.

## 3. Herramientas y entorno de pruebas

### 3.1. Herramientas utilizadas

| Plataforma | Herramienta | Configuración identificada | Uso |
|---|---|---|---|
| Backend | Jest | Versión declarada `^30.4.2` | Ejecución de pruebas unitarias e integración. |
| Backend | Supertest | `^7.2.2` | Verificación de endpoints HTTP y contratos de respuesta. |
| Frontend | Jest | `29.7.0` | Ejecución de pruebas unitarias e integración. |
| Frontend | jest-expo | `~57.0.6` | Entorno de pruebas para la aplicación Expo/React Native. |
| Frontend | Testing Library React | `^16.3.3` | Renderizado, consulta e interacción con componentes. |
| Frontend | jest-environment-jsdom | `^30.5.2` | Entorno DOM para pruebas de componentes web. |

### 3.2. Comandos de ejecución

Los comandos informados para ejecutar las suites son los siguientes.

**Backend:**

```powershell
cd backend
npm test -- --runInBand --verbose
```

**Frontend:**

```powershell
cd frontend
npm test -- --runInBand --verbose
```

**Generación de cobertura:**

```powershell
npm test -- --coverage --runInBand --coverageReporters=text --coverageReporters=html --coverageReporters=json-summary
```

La cobertura se genera por separado para cada plataforma. El reporte HTML permite revisar los archivos y bloques no cubiertos; el resumen JSON permite conservar los valores de sentencias, ramas, funciones y líneas.

### 3.3. Criterios de entrada

Antes de ejecutar las pruebas se consideran las siguientes condiciones:

1. Código disponible en la versión que se desea validar y dependencias instaladas.
2. Rama y hash del commit identificados para asociar los resultados a una versión concreta.
3. Variables de entorno necesarias configuradas localmente, sin exponer secretos en los reportes.
4. Fixtures, mocks y datos de prueba disponibles para aislar dependencias externas cuando corresponda.
5. Servicios y configuración de pruebas accesibles para las suites de integración que los requieran.
6. Herramientas Jest, Supertest y dependencias del frontend instaladas correctamente.
7. Para el E2E manual, aplicación instalada en el teléfono, backend disponible, conexión de red y permisos de ubicación habilitados.

### 3.4. Criterios de salida

La validación automatizada se considera satisfactoria cuando los casos ejecutados finalizan sin fallos y los escenarios negativos manejan las entradas inválidas según el comportamiento esperado.

Para los controles manuales se requiere que el flujo E2E pueda completarse desde la ubicación de origen hasta la visualización de alternativas y que las funcionalidades comprometidas de cada sprint sean revisadas por la profesora guía.

Los defectos que impiden los flujos principales deben corregirse antes del cierre. Los defectos restantes deben documentarse con su impacto y estado. La cobertura se informa por sentencias, ramas, funciones y líneas, diferenciando backend y frontend.

Los resultados deben conservarse mediante reportes generados por las herramientas, con fecha y referencia al commit utilizado. Cuando esta relación no pueda verificarse directamente desde el archivo generado, debe declararse como limitación.

No se establece un porcentaje mínimo único de cobertura para ambas plataformas. Los sectores sin cobertura se identifican como limitaciones o deuda técnica.

## 4. Niveles de prueba e inventario

El inventario se contabiliza por instancias ejecutables de Jest y no solamente por cantidad de archivos. Las pruebas parametrizadas se consideran según sus casos ejecutables.

| Nivel | Suites backend | Suites frontend | Total de suites | Casos ejecutados |
|---|---:|---:|---:|---:|
| Unitarias | 18 | 26 | 44 | 225 |
| Integración y componentes | 10 | 4 | 14 | 58 |
| **Total automatizado** | **28** | **30** | **58** | **283** |

Los controles manuales se contabilizan por separado porque utilizan unidades diferentes:

| Tipo | Cantidad | Descripción y estado informado |
|---|---:|---|
| E2E manual | 1 flujo | Recorrido principal de consulta de rutas en un dispositivo móvil. El equipo confirmó su realización; falta incorporar captura o grabación fechada. |
| Aceptación | 3 validaciones | Una revisión de cierre por cada sprint. El equipo informó que los tres sprints fueron cerrados por la profesora guía; faltan actas, tickets o correos independientes en el paquete de evidencias. |

Las 283 pruebas automatizadas no incluyen el flujo E2E manual ni las tres validaciones de aceptación.

## 5. Inventario de pruebas unitarias

### 5.1. Backend — 127 casos en 18 suites

| ID | Archivo de prueba | Casos | Verificación |
|---|---|---:|---|
| B-UT-01 | `a-star.test.js` | 8 | Búsqueda A*, perfiles, optimalidad, conectividad, heurística y comportamiento del grafo. |
| B-UT-02 | `cache-ttl.test.js` | 2 | Vigencia y expiración de la caché. |
| B-UT-03 | `clasificacion-peatonal.test.js` | 12 | Clasificación de vías según tipo y etiquetas de acceso peatonal. |
| B-UT-04 | `contexto.test.js` | 5 | Construcción y comparación del contexto enviado al servicio de IA. |
| B-UT-05 | `costo-ruta.test.js` | 33 | Normalización de riesgo y distancia y cálculo del costo operativo de las aristas, incluidos valores inválidos. |
| B-UT-06 | `grafo-riesgo-por-arista.test.js` | 2 | Cálculo del riesgo por arista y utilización del riesgo en el grafo. |
| B-UT-07 | `interpretacion-rutas.test.js` | 5 | Validación de interpretaciones y rechazo de recomendaciones inválidas. |
| B-UT-08 | `interseccion-riesgo.test.js` | 4 | Exposición parcial o total de aristas respecto de zonas de riesgo. |
| B-UT-09 | `min-heap.test.js` | 4 | Inserción, actualización y extracción ordenada del MinHeap. |
| B-UT-10 | `modelo-riesgo-hibrido.test.js` | 19 | Agrupación, coordenadas coincidentes, componentes temporal e histórico y ponderación 70/30. |
| B-UT-11 | `openai-service.test.js` | 5 | Timeout, autenticación, cuota y errores temporales del servicio OpenAI. |
| B-UT-12 | `perfiles-ruta.test.js` | 5 | Pesos y comportamiento de los perfiles de navegación. |
| B-UT-13 | `red-peatonal-rutas.test.js` | 3 | Consulta de red por BBOX y comportamiento sin segmentos o fallback. |
| B-UT-14 | `riesgo-service.test.js` | 5 | Normalización, clasificación y cálculo del puntaje de riesgo. |
| B-UT-15 | `ruta-algoritmo-principal.test.js` | 3 | Uso del algoritmo A* y MinHeap en el cálculo principal por perfil. |
| B-UT-16 | `ruta-yen.test.js` | 2 | Generación y ordenamiento de caminos alternativos mediante Yen. |
| B-UT-17 | `solicitud-interpretacion.test.js` | 4 | Construcción de instrucciones y contexto para interpretar rutas. |
| B-UT-18 | `validar-respuesta.test.js` | 6 | Validación de respuestas de IA, JSON inválido y recomendaciones no permitidas. |
| **Total** | **18 suites** | **127** | |

### 5.2. Frontend — 98 casos en 26 suites

| Archivo de prueba | Casos | Verificación |
|---|---:|---|
| `capas-mapa-native.test.tsx` | 10 | Marcadores, coordenadas válidas, radios, opacidad, zonas, delitos, segmentos y leyenda del mapa nativo. |
| `shared-components.test.tsx` | 9 | Temas, componentes compartidos, contenido plegable, enlaces, insignias y navegación. |
| `pantalla-inicio.test.tsx` | 2 | Selección de preferencias y continuación desde la pantalla inicial. |
| `controles-mapa-native.test.tsx` | 4 | Planificador, selección de origen, comuna, horario, perfil y búsqueda de direcciones. |
| `ubicaciones-mapa-web.test.tsx` | 3 | Selección de parámetros, búsqueda de direcciones y estados de error del panel web. |
| `mapa-api.test.ts` | 2 | Selección de URL local y pública según el entorno. |
| `web-shared.test.tsx` | 2 | Adaptaciones compartidas y resolución del esquema de color. |
| `animated-icon.test.tsx` | 2 | Comportamiento del icono animado y control de la pantalla de carga. |
| `home-screen.test.tsx` | 2 | Selección inicial del perfil y apertura del mapa. |
| `app-layout.test.tsx` | 2 | Configuración del layout y selección del tema. |
| `visibilidad-capas.test.ts` | 6 | Visibilidad independiente y simultánea de las capas del mapa. |
| `app-tabs-web.test.tsx` | 2 | Navegación web, etiquetas y controles de pestañas. |
| `controles-capas-native.test.tsx` | 4 | Apertura del panel, switches, estados de ubicación y cierre del modal. |
| `panel-resultados-native.test.tsx` | 6 | Estados vacíos, errores, progreso, métricas, selección de alternativas e interpretación de IA. |
| `direccion.test.ts` | 5 | Normalización de búsquedas, resultados vacíos, errores HTTP y errores de red. |
| `capas-concentracion.test.tsx` | 2 | Renderizado de concentración y selección de grupos en mapa nativo. |
| `use-color-scheme-native.test.tsx` | 3 | Reexportación de los esquemas claro, oscuro y no especificado. |
| `controles-mapa-web.test.tsx` | 6 | Controles heredados del mapa web, zoom, comunas, horario y estados visuales. |
| `zonas-proximidad.test.js` | 3 | Asociación de puntos con zonas cercanas y aplicación de umbrales. |
| `home-screen-web.test.tsx` | 1 | Conexión de la ruta web de inicio con el componente de mapa. |
| `concentracion-delitos.test.ts` | 7 | Agrupación de coordenadas, contadores, colores, horarios y conservación de registros. |
| `capas-mapa-web.test.tsx` | 4 | Representación de vías, zonas, delitos y leyenda del mapa web. |
| `mapa-riesgo-web.test.tsx` | 2 | Carga diferida del cliente web y manejo de errores de importación. |
| `capa-concentracion-web.test.tsx` | 1 | Representación de concentración de delitos en web. |
| `horario.test.js` | 4 | Aceptación y rechazo de rangos horarios. |
| `origen-destino.test.js` | 4 | Validación de origen y destino definidos o ausentes. |
| **Total** | **98** | **26 suites** |

Las pruebas relacionadas con componentes web se mantienen debido a que el repositorio conserva código de compatibilidad web. No representan una validación de una entrega web del MVP.

## 6. Inventario de pruebas de integración y componentes

### 6.1. Backend — 32 casos en 10 suites

| ID | Archivo de prueba | Casos | Verificación |
|---|---|---:|---|
| B-IT-01 | `app.test.js` | 6 | Endpoints `/health` y `/api/delitos`, estado y estructura de respuesta. |
| B-IT-02 | `horario.integration.test.js` | 1 | Integración del filtro horario. |
| B-IT-03 | `interpretacion-rutas.integration.test.js` | 4 | Flujo de contexto, validación de respuesta, errores de API y perfiles duplicados. |
| B-IT-04 | `perfiles-ruta.integration.test.js` | 4 | Cálculo según perfiles menor riesgo, equilibrado y más rápido; rechazo de perfil no definido. |
| B-IT-05 | `red-peatonal.integration.test.js` | 3 | Obtención de red peatonal y construcción del grafo. |
| B-IT-06 | `riesgo-red.integration.test.js` | 3 | Asociación del riesgo a segmentos de la red. |
| B-IT-07 | `ruta-sin-conectividad.test.js` | 2 | Respuesta cuando no existe conexión y consulta de red limitada por BBOX. |
| B-IT-08 | `ruta.integration.test.js` | 1 | Cálculo de una ruta válida entre origen y destino. |
| B-IT-09 | `rutas-alternativas.integration.test.js` | 5 | Generación, filtrado y orden de rutas alternativas. |
| B-IT-10 | `rutas-http.contract.test.js` | 3 | Contrato HTTP de costos y documentación Swagger. |
| **Total** | **10 suites** | **32** | |

### 6.2. Frontend — 26 casos en 4 suites

| Archivo de prueba | Casos | Verificación |
|---|---:|---|
| `mapa-riesgo-cliente-web.test.tsx` | 5 | Carga de capas, selección de puntos, consulta de rutas, preferencias, controles cartográficos y estados de geolocalización del cliente web. |
| `mapa-riesgo-native.test.tsx` | 14 | Carga de delitos y zonas, selección de puntos, ubicación GPS, permisos, errores de carga, rutas y detalles de zonas en el mapa nativo. |
| `visualizacion-ruta.test.js` | 4 | Normalización de geometría, presentación de distancia en metros y kilómetros y rechazo de geometría inválida. |
| `seleccion-puntos.test.js` | 3 | Selección de origen y destino mediante eventos del mapa. |
| **Total** | **4 suites** | **26** |

Las pruebas frontend que utilizan mocks verifican el comportamiento de los componentes bajo condiciones controladas. No equivalen a una prueba E2E completa ni demuestran por sí solas la interacción con todos los servicios reales de producción.

## 7. Casos negativos

Los casos negativos verifican que el sistema controle situaciones inválidas, datos incompletos, respuestas inesperadas o situaciones en las que no es posible completar una operación.

### CP-NEG-01 — Ruta sin conectividad

| Campo | Descripción |
|---|---|
| Requerimiento y HU | RF-09; SEG-45 y SEG-2. |
| Tipo | Negativo — integración backend. |
| Precondición | El grafo de prueba contiene nodos de origen y destino sin conexión entre sí. |
| Pasos | Preparar el grafo desconectado, solicitar el cálculo entre origen y destino y revisar el indicador de resultado y el recorrido retornado. |
| Resultado esperado | El servicio indica que no se encontró ruta (`encontrada=false`) y no entrega un recorrido inexistente como válido. |
| Resultado obtenido | Prueba aprobada. Se comprueba que el servicio devuelve `encontrada=false` cuando no existe conexión. |
| Suite asociada | `ruta-sin-conectividad.test.js`. |

### CP-NEG-02 — Respuesta JSON inválida del servicio de IA

| Campo | Descripción |
|---|---|
| Requerimiento y HU | RF-11; SEG-46. |
| Tipo | Negativo — unitaria backend. |
| Precondición | El servicio recibe una respuesta del modelo que no contiene JSON válido o no cumple la estructura requerida. |
| Pasos | Simular una respuesta inválida, ejecutar la validación y comprobar que no se genere una interpretación válida a partir de datos incorrectos. |
| Resultado esperado | La respuesta se rechaza o se normaliza como error controlado; no se acepta una recomendación inválida. |
| Resultado obtenido | Prueba aprobada. La salida de Jest registra advertencias controladas asociadas a respuestas inválidas, incluyendo `IA_JSON_INVALIDO`. |
| Suite asociada | `validar-respuesta.test.js`. |

### CP-NEG-03 — Rango horario no permitido

| Campo | Descripción |
|---|---|
| Requerimiento y HU | RF-05; SEG-3. |
| Tipo | Negativo — unitaria frontend. |
| Precondición | La función de validación recibe un rango vacío o con formato no permitido. |
| Pasos | Entregar un valor horario vacío o inválido, ejecutar la validación y revisar el resultado. |
| Resultado esperado | El valor inválido es rechazado y no se utiliza como filtro válido. |
| Resultado obtenido | Prueba aprobada dentro de las suites unitarias del frontend. |
| Suite asociada | `frontend/tests/unitarias/horario.test.js`. |

### CP-NEG-04 — Geometría de ruta inválida

| Campo | Descripción |
|---|---|
| Requerimiento y HU | RF-10; SEG-129. |
| Tipo | Negativo — integración de componente/frontend. |
| Precondición | La función de presentación recibe una geometría ausente o con estructura inválida. |
| Pasos | Entregar una geometría inválida, ejecutar la normalización y comprobar la geometría resultante y la distancia presentada. |
| Resultado esperado | La geometría inválida se rechaza o se transforma en un resultado vacío controlado; no se dibuja un recorrido incorrecto. |
| Resultado obtenido | Prueba aprobada. La normalización controla las geometrías inválidas. |
| Suite asociada | `frontend/tests/integracion/visualizacion-ruta.test.js`. |

Estos casos negativos representan verificaciones funcionales específicas. No sustituyen un escaneo formal de seguridad ni una prueba de penetración.

## 8. Prueba manual de extremo a extremo

### E2E-MAN-01 — Consulta de ruta en dispositivo móvil

| Campo | Descripción |
|---|---|
| Tipo | Extremo a extremo manual. |
| Requerimientos relacionados | RF-06, RF-08, RF-09, RF-10 y RF-12. |
| Precondición | Aplicación instalada en el teléfono, backend disponible, conexión de red y permiso GPS concedido. |
| Entorno | Aplicación móvil Android del MVP. |

**Pasos de ejecución:**

1. Abrir RutaSegura en el teléfono.
2. Obtener la ubicación actual mediante GPS.
3. Seleccionar un destino en el mapa.
4. Solicitar el cálculo de rutas.
5. Esperar la respuesta del backend y visualizar las alternativas.
6. Revisar los recorridos y sus indicadores de distancia y riesgo.

**Resultado esperado:** el usuario completa el flujo desde la ubicación de origen hasta la visualización de rutas alternativas sin bloqueos, obteniendo los datos y geometrías proporcionados por el backend.

**Resultado obtenido:** el equipo confirmó que el flujo fue realizado manualmente en un teléfono.

**Evidencia:** no se adjuntó una captura o grabación fechada de la ejecución en el paquete de evidencias disponible. Por lo tanto, el resultado se conserva como confirmado por el equipo, pero pendiente de respaldo audiovisual.

No se dispone de una suite E2E automatizada. Este recorrido se considera una validación manual del flujo principal.

## 9. Pruebas de aceptación

Se consideran tres puntos de control, correspondientes al cierre de cada sprint del proyecto.

| ID | Alcance | Responsable | Criterio de aprobación | Resultado informado |
|---|---|---|---|---|
| AC-01 | Revisión de funcionalidades del Sprint 1. | Profesora guía. | Confirmación de que las funcionalidades revisadas cumplen los objetivos y criterios comprometidos para el sprint. | Cerrado según confirmación del equipo. |
| AC-02 | Revisión de funcionalidades del Sprint 2. | Profesora guía. | Confirmación de que las funcionalidades revisadas cumplen los objetivos y criterios comprometidos para el sprint. | Cerrado según confirmación del equipo. |
| AC-03 | Revisión de funcionalidades del Sprint 3. | Profesora guía. | Confirmación de que las funcionalidades revisadas cumplen los objetivos y criterios comprometidos para el sprint. | Cerrado según confirmación del equipo. |

Los tres sprints fueron dados por cerrados por la profesora guía, según lo informado por el equipo. No se adjuntaron actas, tickets o correos independientes que permitan verificar documentalmente cada aceptación.

El cierre general de un sprint no sustituye la aprobación individual de los criterios de aceptación de cada historia de usuario.

## 10. Validación exploratoria de usabilidad

Además del flujo funcional, se realizaron sesiones exploratorias con entre tres y cuatro participantes. Se recogieron observaciones cualitativas relacionadas con el uso de la aplicación y la ubicación directa mediante GPS.

Los comentarios fueron generalmente favorables respecto de la comodidad de uso y la utilidad de la ubicación directa. Una persona mayor presentó algunas dificultades de interacción.

A2 define como criterio formal que al menos cuatro de cinco participantes completen cuatro tareas sin ayuda. Sin embargo, las sesiones exploratorias realizadas no cuentan con un registro individual del cumplimiento de cada tarea, asistencia requerida y tiempo empleado. Por lo tanto, no es posible calcular el porcentaje de cumplimiento ni afirmar que se alcanzó el umbral formal de usabilidad.

El resultado se considera exploratorio y cualitativo, no una medición formal de aceptación de usabilidad.

## 11. Resultados de ejecución automatizada

### 11.1. Resumen general

La última ejecución informada registró 283 pruebas automatizadas aprobadas, distribuidas en 58 suites entre backend y frontend.

| Plataforma | Suites aprobadas | Pruebas aprobadas | Pruebas fallidas | Tiempo de ejecución informado |
|---|---:|---:|---:|---:|
| Backend | 28 | 159 | 0 | 28,476 s |
| Frontend | 30 | 124 | 0 | 6,985 s en ejecución verbose sin cobertura; 7,499 s en ejecución con cobertura. |
| **Total** | **58** | **283** | **0** | — |

No se reportaron suites ni pruebas fallidas en las ejecuciones compartidas.

### 11.2. Cobertura de backend

El reporte de cobertura de backend registra los siguientes resultados:

| Indicador | Cubiertos | Total | Cobertura |
|---|---:|---:|---:|
| Sentencias | 1.708 | 2.351 | 72,64 % |
| Ramas | 835 | 1.562 | 53,45 % |
| Funciones | 232 | 310 | 74,83 % |
| Líneas | 1.627 | 2.218 | 73,35 % |

**Distribución por área del backend:**

| Área | Sentencias | Ramas | Funciones | Líneas |
|---|---:|---:|---:|---:|
| `src` | 100 % | 100 % | 100 % | 100 % |
| `src/config` | 96,77 % | 70 % | 100 % | 96,77 % |
| `src/controllers` | 40 % | 25,45 % | 47,05 % | 40 % |
| `src/routes` | 100 % | 100 % | 100 % | 100 % |
| `src/services` | 72,57 % | 52,02 % | 72,83 % | 73,37 % |
| `src/services/ia` | 89,86 % | 76,21 % | 100 % | 89,86 % |

**Análisis del resultado:**

El backend presenta un 73,35 % de cobertura de líneas y un 74,83 % de cobertura de funciones. La cobertura de ramas es menor, con un 53,45 %, lo que indica que existen caminos condicionales que no fueron recorridos por las pruebas.

El área de controladores presenta la menor cobertura entre las áreas principales: 40 % de líneas, 25,45 % de ramas y 47,05 % de funciones. Los servicios alcanzan un 73,37 % de líneas, mientras que los servicios de IA registran un 89,86 %.

Se mantiene como mejora ampliar las pruebas para escenarios de controladores, validaciones de entrada, respuestas de error y ramas condicionales de los servicios.

### 11.3. Cobertura de frontend

El reporte de cobertura de frontend registra los siguientes resultados:

| Indicador | Cubiertos | Total | Cobertura |
|---|---:|---:|---:|
| Sentencias | 1.140 | 1.362 | 83,7 % |
| Ramas | 940 | 1.216 | 77,3 % |
| Funciones | 316 | 367 | 86,1 % |
| Líneas | 1.083 | 1.280 | 84,6 % |

**Distribución por área del frontend:**

| Área | Sentencias | Ramas | Funciones | Líneas |
|---|---:|---:|---:|---:|
| `src/app` | 100 % | 87,5 % | 100 % | 100 % |
| `src/components` | 100 % | 91,89 % | 100 % | 100 % |
| `src/components/mapa` | 95,45 % | 91,3 % | 100 % | 97,36 % |
| `src/components/mapa/native` | 81,02 % | 78,55 % | 79,76 % | 82,64 % |
| `src/components/mapa/web` | 81,25 % | 69,92 % | 87,5 % | 81,91 % |
| `src/components/ui` | 100 % | 83,33 % | 100 % | 100 % |
| `src/constants` | 100 % | 100 % | 100 % | 100 % |
| `src/hooks` | 100 % global en el directorio; existe un archivo de esquema nativo con 0 % de cobertura atribuida. | | | |

**Análisis del resultado:**

El frontend alcanza un 84,6 % de cobertura de líneas, 83,7 % de sentencias, 86,1 % de funciones y 77,3 % de ramas. Los componentes generales y las utilidades de mapa presentan cobertura elevada.

El área del mapa nativo registra un 82,64 % de líneas y el área web un 81,91 %. Se mantienen caminos sin ejecutar en componentes de mapa, especialmente en condiciones y estados alternativos.

El reporte también muestra `tests/mocks` con cobertura elevada. Por ello, los porcentajes corresponden al conjunto instrumentado por la configuración de Jest y deben interpretarse de acuerdo con ese alcance; no representan una garantía de que todos los flujos reales de la aplicación estén cubiertos.

### 11.4. Interpretación conjunta

Las 283 pruebas automatizadas finalizaron aprobadas. Esto demuestra que los casos incluidos en las suites funcionaron bajo las condiciones controladas definidas en los tests.

La cobertura de backend evidencia oportunidades de mejora en ramas y controladores. En frontend, aunque la cobertura global de líneas es mayor, todavía existen estados y rutas de ejecución de los componentes de mapa que no están completamente ejercitados.

No se calcula un porcentaje de cobertura combinado, porque los reportes corresponden a configuraciones y conjuntos de archivos diferentes.

Las pruebas automatizadas utilizan mocks en determinados componentes y servicios. Por lo tanto, sus resultados no sustituyen la validación manual del flujo completo en un dispositivo ni verificaciones de disponibilidad de proveedores externos.

### 11.5. Observaciones de las ejecuciones

Durante la ejecución de cobertura del frontend se registraron advertencias de Jest relacionadas con `ExpoModulesCoreJSLogger`, incluyendo mensajes de tipo `Cannot log after tests are done`. Las suites finalizaron aprobadas, pero estas advertencias quedan registradas como observación técnica para revisar la inicialización del logger de Expo en el entorno de pruebas.

También se observó un mensaje de error HTTP 503 al consultar la red peatonal en una prueba del cliente web. La suite correspondiente finalizó aprobada; el registro forma parte del escenario de manejo de error probado y no corresponde a una suite fallida.

## 12. Registro de defectos corregidos

Los siguientes defectos fueron identificados y reportados como corregidos durante el desarrollo.

| ID | Defecto | Severidad | Corrección | Verificación relacionada | Estado |
|---|---|---|---|---|---|
| SEG-183 | Cálculo incorrecto del riesgo de zonas y segmentos. | No registrada en los antecedentes disponibles. | Se ajustó el modelo híbrido, estableciendo 70 % para el componente temporal y 30 % para el histórico. Dentro del temporal se considera 70 % para zonas de riesgo y 30 % para delitos aislados. | `modelo-riesgo-hibrido.test.js`, `riesgo-service.test.js`, `interseccion-riesgo.test.js` y `riesgo-red.integration.test.js`. | Corregido según el equipo. Las pruebas relacionadas están aprobadas; no se identificó una regresión independiente que reproduzca el defecto original. |
| SEG-144 | Visualización incorrecta de delitos y zonas de riesgo, incluyendo circunferencias que se extendían sobre el agua. | No registrada en los antecedentes disponibles. | Se ajustó la ubicación de las zonas y el radio de representación utilizado por el sistema. | `concentracion-delitos.test.ts`, `capas-concentracion.test.tsx` y `visibilidad-capas.test.ts`. | Corregido según la revisión de Sprint 2. No se identificó una prueba de regresión independiente que reproduzca el defecto original. |

No se asignan severidades que no se encuentren registradas en los antecedentes del proyecto. Tampoco se afirma que no existan defectos abiertos en Jira, ya que no se dispone de una auditoría independiente del backlog completo.

## 13. Identificación de la ejecución, fecha y commit

La información proporcionada para asociar los resultados de las pruebas corresponde a la siguiente referencia:

| Campo | Valor |
|---|---|
| Fecha de consolidación informada | 14-12-2026 |
| Commit de referencia informado | `77a320d79ffaeff8e332e9d90e2c53b336a62730` |
| Ejecución backend | 28 suites aprobadas y 159 pruebas aprobadas. |
| Ejecución frontend | 30 suites aprobadas y 124 pruebas aprobadas. |
| Cobertura backend | Reporte HTML y resumen con sentencias, ramas, funciones y líneas. |
| Cobertura frontend | Reporte HTML y resumen con sentencias, ramas, funciones y líneas. |

**Limitación de trazabilidad:** el hash completo fue informado para identificar la versión de referencia de la ejecución. Los logs de consola compartidos no incorporan el hash dentro de su contenido. Por ello, la asociación entre los reportes y ese commit se registra según la información proporcionada por el equipo, pero no se puede verificar de manera independiente desde los logs originales.

La fecha consignada corresponde a la fecha de consolidación informada para este documento. Si los reportes originales fueron generados en otro momento, debe conservarse su fecha real de generación al incorporarlos al repositorio.

## 14. Organización y estado de evidencias

Se propone conservar las evidencias en la siguiente estructura dentro del repositorio:

```text
docs/
└── pruebas/
    ├── Plan_de_pruebas.md
    └── evidencias/
        ├── backend/
        │   ├── cobertura/
        │   └── ejecucion-backend.txt
        ├── frontend/
        │   ├── cobertura/
        │   └── ejecucion-frontend.txt
        ├── e2e/
        │   └── ejecucion-dispositivo/
        └── aceptacion/
            ├── sprint-1/
            ├── sprint-2/
            └── sprint-3/
```

| Evidencia | Contenido | Estado según antecedentes disponibles |
|---|---|---|
| Reporte de cobertura backend | Reporte HTML y resumen JSON de Jest. | Resultados de cobertura disponibles en el reporte compartido; falta confirmar su incorporación como archivos versionados en la carpeta de evidencias. |
| Reporte de cobertura frontend | Reporte HTML y resumen JSON de Jest. | Resultados de cobertura disponibles en el reporte compartido; falta confirmar su incorporación como archivos versionados en la carpeta de evidencias. |
| Salida de ejecución backend | Salida de consola con 28 suites y 159 pruebas aprobadas. | Resultado compartido por el equipo. Falta confirmar que el log original se conserve como archivo en el repositorio. |
| Salida de ejecución frontend | Salida verbose y ejecución con cobertura; 30 suites y 124 pruebas aprobadas. | Salida compartida por el equipo. Falta confirmar que el log original se conserve como archivo en el repositorio. |
| E2E manual | Capturas o grabación del flujo en teléfono. | Pendiente de incorporación. La ejecución fue confirmada por el equipo. |
| Aceptación de sprints | Actas, tickets o correos de cierre. | Pendiente de incorporación. El cierre fue informado por el equipo. |
| Aprobación de historias | Evidencia de aprobación individual desde Jira. | No disponible en los antecedentes revisados. |

Cada evidencia debe permitir identificar la plataforma, tipo de prueba, fecha real de ejecución, commit utilizado, comando de ejecución y resultado obtenido. Los reportes HTML y JSON deben conservarse sin modificar sus valores originales.

## 15. Limitaciones y deuda técnica identificadas

A partir de los resultados y antecedentes disponibles se identifican las siguientes mejoras:

| ID | Área | Limitación observada | Acción de mejora |
|---|---|---|---|
| DT-01 | Backend — controladores | Cobertura de líneas de 40 % y cobertura de ramas de 25,45 %. | Agregar pruebas unitarias y de integración para escenarios de éxito, validaciones, errores y parámetros inválidos de los controladores. |
| DT-02 | Backend — servicios | Cobertura de ramas de 52,02 % en `src/services`. | Ampliar pruebas de caminos condicionales y respuestas ante datos incompletos o servicios externos no disponibles. |
| DT-03 | Frontend — mapa nativo | Cobertura de líneas de 82,64 % y ramas de 78,55 %. | Agregar pruebas para estados alternativos, permisos, errores, estados vacíos y combinaciones de capas. |
| DT-04 | Frontend — mapa web | Cobertura de líneas de 81,91 % y ramas de 69,92 %. | Mantener pruebas de compatibilidad del código existente y documentar que no representa la entrega móvil del MVP. |
| DT-05 | Selección de origen/destino | `origen-destino.test.js` define una función auxiliar dentro del propio test en vez de importar directamente la implementación productiva. | Revisar el test para validar el módulo productivo y no una copia de la lógica dentro del archivo de prueba. |
| DT-06 | Entorno de pruebas Expo | Se registran advertencias de `ExpoModulesCoreJSLogger` durante la ejecución de cobertura, pese a que las suites finalizan aprobadas. | Revisar la inicialización y limpieza de módulos nativos en la configuración de Jest. |
| DT-07 | Evidencia E2E | No se adjuntó captura o video fechado del flujo manual en el teléfono. | Conservar una grabación o conjunto de capturas que permita revisar el flujo de extremo a extremo. |
| DT-08 | Aceptación | No se adjuntaron actas, tickets o correos independientes para respaldar los cierres de sprint. | Incorporar el respaldo documental de las revisiones de aceptación. |

## 16. Verificaciones no cubiertas por este plan

Los requerimientos no funcionales de seguridad y eficiencia definidos en A2 no quedan demostrados por las pruebas automatizadas de este documento.

| Requerimiento | Verificación necesaria | Estado informado |
|---|---|---|
| RNF-01 — Seguridad | Escaneo formal, revisión de exposición de información sensible y verificación de entradas inválidas según los escenarios de A2. | No se adjunta reporte formal de escáner de seguridad. Las pruebas negativas funcionales no sustituyen este control. |
| RNF-02 — Eficiencia | Prueba de carga con cinco usuarios concurrentes, medición de tiempos p95 y tasa de errores. | No se dispone de resultados de carga ni mediciones p95. La prueba de TTL acredita expiración de caché, no rendimiento bajo concurrencia. |
| RNF-03 — Usabilidad | Evaluación formal con cinco participantes y cuatro tareas, registrando cumplimiento y necesidad de asistencia. | Se realizaron sesiones exploratorias con entre tres y cuatro participantes, pero no existe registro cuantitativo suficiente para acreditar el umbral formal. |

Estas verificaciones deben mantenerse como pendientes y no deben considerarse aprobadas por el hecho de que las suites unitarias e integración hayan finalizado correctamente.

## 17. Conclusión

La ejecución automatizada disponible de RutaSegura registra 283 pruebas aprobadas, distribuidas en 58 suites entre backend y frontend, sin pruebas fallidas. Los resultados respaldan los comportamientos incluidos en las suites bajo las condiciones controladas definidas para cada prueba.

La cobertura alcanza un 73,35 % de líneas en backend y un 84,6 % en frontend. En backend se observa una oportunidad importante de mejora en la cobertura de ramas y controladores. En frontend permanecen caminos sin ejecutar en componentes de mapa y estados alternativos.

El equipo informó que el flujo principal E2E fue realizado manualmente en un teléfono y que los tres sprints fueron cerrados por la profesora guía. Sin embargo, no se adjuntaron evidencias audiovisuales ni documentos independientes de aceptación. Las sesiones exploratorias de usabilidad aportaron observaciones cualitativas, pero no permiten demostrar el cumplimiento del umbral formal definido en A2.

Por último, las pruebas funcionales no sustituyen los escaneos de seguridad ni las pruebas de carga. Estas verificaciones, junto con la incorporación de reportes originales fechados y asociados de forma verificable a un commit, permanecen como aspectos pendientes para completar la evidencia del proyecto.
