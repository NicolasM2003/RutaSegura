# A4. Matriz de trazabilidad — RutaSegura

**Corte de información:** 14-12-2026

## 1. Objetivos y requerimientos relacionados

Esta matriz relaciona los objetivos específicos de RutaSegura con los requerimientos funcionales y no funcionales, los elementos de implementación, las historias de usuario, los casos de prueba y las referencias de integración en Git.

Los estados indican el resultado real de la implementación y de las verificaciones disponibles. Una prueba automatizada aprobada no demuestra por sí sola la exactitud de los datos originales, la validación externa del modelo de riesgo ni el cumplimiento de los escenarios de calidad que requieren mediciones específicas.

### 1.1. Objetivos específicos

| Objetivo | Descripción |
|---|---|
| OE-1 | Procesar, almacenar y analizar datos delictuales georreferenciados para utilizarlos en mapas de calor y rutas. |
| OE-2 | Representar las zonas de riesgo mediante mapas de calor y elementos visuales que permitan identificar sectores de mayor concentración delictual. |
| OE-3 | Generar rutas peatonales que consideren el riesgo y la distancia, ofreciendo alternativas según distintos perfiles de navegación. |
| OE-4 | Desarrollar una aplicación móvil que permita consultar mapas, rutas y filtros de seguridad. |

### 1.2. Resultado general de los objetivos

| Objetivo | Resultado al cierre | Aspectos pendientes |
|---|---|---|
| OE-1 | Se encuentran almacenados 1.948 registros delictuales en Supabase. Se utilizaron dos fuentes independientes: SIED Territorial y OpenStreetMap. | No se ha comprobado individualmente la correspondencia exacta de cada delito con su coordenada. La meta original de tres fuentes independientes no fue alcanzada. |
| OE-2 | Se implementó el cálculo de riesgo y la representación de delitos y zonas de riesgo. Existen pruebas automatizadas para el cálculo y su visualización. | No se cuenta con una medición cuantitativa de usuarios que permita demostrar el reconocimiento correcto de las zonas de riesgo. |
| OE-3 | Se implementó el cálculo de rutas mediante Dijkstra, A*, MinHeap y Yen, incorporando perfiles que ponderan riesgo y distancia. | Las pruebas automatizadas verifican el funcionamiento de los algoritmos, pero no existe una medición consolidada de todos los escenarios cuantitativos definidos en A1. |
| OE-4 | Se desarrolló la aplicación móvil con React Native y Expo. La última ejecución general informada del frontend registró 30 suites y 124 pruebas aprobadas. | La evaluación formal de usabilidad no alcanzó el procedimiento definido de cinco participantes y cuatro tareas. El flujo manual E2E fue realizado, pero falta incorporar evidencia audiovisual fechada. |

### 1.3. Requerimientos funcionales

Las prioridades y asociaciones de objetivos se mantienen según la especificación de A2.

| Requerimiento | Descripción resumida | Prioridad | Objetivo relacionado |
|---|---|---|---|
| RF-01 | Consultar y procesar datos delictuales georreferenciados desde Supabase. | Must | OE-1 |
| RF-02 | Obtener y disponer de una red peatonal georreferenciada de OpenStreetMap. | Must | OE-1, OE-3 |
| RF-03 | Calcular y clasificar zonas y segmentos según su nivel de riesgo. | Must | OE-2 |
| RF-04 | Visualizar delitos y zonas de riesgo en el mapa. | Must | OE-2, OE-4 |
| RF-05 | Filtrar la información por comuna y rango horario. | Must | OE-2, OE-3 |
| RF-06 | Obtener y visualizar la ubicación actual del usuario. | Should | OE-3, OE-4 |
| RF-07 | Buscar una dirección y utilizar el resultado como ubicación en el mapa o recorrido. | Should | OE-3, OE-4 |
| RF-08 | Seleccionar y modificar el origen y destino de un recorrido. | Must | OE-3 |
| RF-09 | Generar rutas alternativas considerando riesgo y distancia. | Must | OE-3 |
| RF-10 | Mostrar geometría, distancia, tiempo y métricas de riesgo de las rutas. | Must | OE-3, OE-4 |
| RF-11 | Interpretar las alternativas mediante el servicio de IA. | Should | OE-3, OE-4 |
| RF-12 | Utilizar las funcionalidades principales desde la aplicación móvil. | Must | OE-4 |

---

## 2. Matriz de trazabilidad funcional

La columna **Modelo / elemento** identifica los servicios, módulos, datos o componentes de la implementación relacionados con cada requerimiento.

Los casos de prueba utilizan la nomenclatura de A5:

- `B-UT`: pruebas unitarias del backend.
- `B-IT`: pruebas de integración del backend.
- `F-UT`: pruebas unitarias del frontend.
- `F-IT`: pruebas de integración de componentes del frontend.
- `CP-NEG`: casos negativos.
- `E2E-MAN`: flujo manual de extremo a extremo en dispositivo.

Las pruebas incorporadas en la última ampliación del frontend se identifican adicionalmente mediante `TI` y `TU`, según el inventario complementario de A5.

| Objetivo | Requerimiento | Modelo / elemento | HU / Bug | Sprint | Caso de prueba | Evidencia | Resultado real | PR / tag |
|---|---|---|---|---|---|---|---|---|
| OE-1 | RF-01 (Must) | Servicio de delitos, registros georreferenciados, Supabase y API `/api/delitos`. | SEG-10 — Datos delictuales georreferenciados. | 1 | B-IT-01. | A5: `app.test.js`, verificación de `/health` y `/api/delitos`; salida de Jest. | Aprobado en pruebas de integración. La suite verifica el comportamiento del endpoint, pero no demuestra la correspondencia integral de los 1.948 registros con los archivos originales ni la exactitud individual de sus coordenadas. | PR #20, commit `8390a8a`; tag `Sprint-1-Final`. Sin PR individual de HU identificado. |
| OE-2 | RF-03 (Must) | `riesgo.service`, `zonas-riesgo.service`; cálculo de puntajes y clasificación Bajo, Medio y Alto. | SEG-11 — Determinación del nivel de riesgo. | 1 | B-UT-10, B-UT-14, B-IT-06. | A5: `modelo-riesgo-hibrido.test.js`, `riesgo-service.test.js` y `riesgo-red.integration.test.js`. | Aprobado en pruebas automatizadas. Se verifica el cálculo y la clasificación del riesgo. Las pruebas no constituyen una validación externa de la metodología utilizada. | PR #20, commit `8390a8a`; tag `Sprint-1-Final`. Sin PR individual de HU identificado. |
| OE-2, OE-4 | RF-04 (Must) | Módulo de mapa, capas de zonas de riesgo y delitos, concentración visual y proximidad de zonas. | SEG-1 — Mapa de calor. | 1 | F-UT-01, F-UT-02, F-UT-03, F-UT-06, F-UT-07; TI-07. | A5: pruebas de concentración, capas y proximidad. Ampliación frontend: prueba de detalle de zona seleccionada en mapa nativo. | Aprobado en pruebas automatizadas. Se verifica la agrupación y visualización de información y el detalle de una zona seleccionada. Falta conservar evidencia visual completa de todos los escenarios en el dispositivo. | PR #20, commit `8390a8a`; tag `Sprint-1-Final`. Sin PR individual de HU identificado. |
| OE-1, OE-3 | RF-02 (Must) | OpenStreetMap, Overpass API, Supabase, `red-peatonal.service` y construcción del grafo peatonal. | SEG-41 — Red peatonal georreferenciada. | 2 | B-UT-13, B-IT-05. | A5: `red-peatonal-rutas.test.js` y `red-peatonal.integration.test.js`. | Parcialmente acreditado. Las pruebas verifican consultas de red, filtrado por BBOX y construcción del grafo. No demuestran por sí solas la persistencia de una nueva carga en Supabase ni la recuperación automática cuando la red no está disponible. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-1, OE-3 | RF-02 (Must) | Clasificación de vías y atributos de OpenStreetMap: `sidewalk`, `footway`, `surface` y `access`. | SEG-42 — Clasificación de segmentos peatonales. | 2 | B-UT-03. | A5: `clasificacion-peatonal.test.js`. | Aprobado en pruebas unitarias. Se verifican los criterios de clasificación de infraestructura peatonal. No se identifica una prueba de integración específica para esta clasificación. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-1, OE-3 | RF-02, RF-03 (Must) | Intersección entre segmentos peatonales y zonas de riesgo; cálculo de riesgo por tramo. | SEG-43 — Riesgo de segmentos peatonales. | 2 | B-UT-08, B-UT-10, B-UT-14, B-IT-06. | A5: `interseccion-riesgo.test.js`, `modelo-riesgo-hibrido.test.js`, `riesgo-service.test.js` y `riesgo-red.integration.test.js`. | Aprobado en pruebas automatizadas. Se verifica la asociación del riesgo a segmentos y aristas de la red peatonal. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-3 | RF-09 (Must) | Costo operativo de aristas: distancia normalizada, riesgo y pesos según perfil; `calcularCostoOperativoArista`. | SEG-44 — Costo de navegación. | 2 | B-UT-05, B-UT-06. | A5: `costo-ruta.test.js` y `grafo-riesgo-por-arista.test.js`. | Aprobado en pruebas unitarias. Se verifica el cálculo del costo de las aristas considerando riesgo y distancia. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-3 | RF-09 (Must) | Grafo peatonal ponderado, algoritmo de búsqueda de caminos y cálculo entre origen y destino. | SEG-45 — Cálculo de ruta ponderada. | 2 | B-UT-01, B-UT-09, B-UT-12, B-UT-15, B-IT-04, B-IT-07, B-IT-08. | A5: pruebas de A*, MinHeap, perfiles, algoritmo principal, conectividad y cálculo de rutas. Evidencias de ejecución agrupadas EV-BE-01 a EV-BE-04. | Aprobado en pruebas automatizadas. Se verifica el cálculo según los perfiles y la respuesta ante grafos sin conectividad. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-2, OE-3 | RF-05 (Must) | Selector de rango horario y filtro aplicado a delitos, zonas de riesgo y resultados asociados. | SEG-3 — Filtro por horario. | 2 | F-UT-04, B-IT-02. | A5: `horario.test.js` y `horario.integration.test.js`. | Aprobado en pruebas automatizadas. Se verifican los valores horarios permitidos y la integración del filtro. No se adjunta evidencia manual de todos los cambios visibles del mapa al modificar el horario. | PR #25, vinculado directamente con el filtro horario; PR #37 como integración de Sprint 2. |
| OE-3, OE-4 | RF-06 (Should) | Geolocalización del dispositivo, permisos GPS y marcador de ubicación actual. | SEG-4 — Visualización de ubicación. | 2 | E2E-MAN-01, TI-02. | A5: flujo manual en teléfono. Ampliación frontend: pruebas de permiso concedido, denegado, servicios apagados, coordenadas inválidas y errores del servicio de ubicación. | Parcial. Las pruebas automatizadas verifican los estados y errores de geolocalización. El flujo general fue realizado manualmente, pero no se adjuntó evidencia audiovisual específica de los permisos y su comportamiento en el dispositivo. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-3, OE-4 | RF-07 (Should) | Servicio de geocodificación y búsqueda de direcciones. | Sin HU vinculada en los Sprints revisados. | No identificado. | TI-06 verifica el estado vacío de una búsqueda sin resultados. No existe un caso identificado para validar una búsqueda exitosa de dirección. | A5: prueba de mapa nativo que presenta el estado vacío de búsqueda. No se identifica evidencia de una respuesta geográfica válida del servicio. | Sin trazabilidad funcional completa. La prueba existente verifica el mensaje cuando no hay resultados, pero no demuestra la localización correcta de una dirección. Requerimiento pendiente de acreditación. | Sin PR individual ni tag identificado. |
| OE-3 | RF-08 (Must) | Estado de selección de puntos en el mapa y envío de coordenadas al backend. | SEG-5 — Selección de origen y destino. | 2 | F-UT-05, F-IT-01, TI-01, E2E-MAN-01. | A5: `origen-destino.test.js`, `seleccion-puntos.test.js` y flujo manual. Ampliación frontend: selección de dos puntos y solicitud de ruta en mapa nativo. | Parcial. La prueba de componente y la prueba de mapa nativo respaldan la selección y consulta. F-UT-05 requiere revisión porque define una función auxiliar dentro del test en lugar de importar directamente la implementación productiva. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-3, OE-4 | RF-10 (Must) | Geometría de ruta, distancia, tiempo estimado y presentación de métricas en el mapa. | SEG-129 — Visualización de ruta. | 2 | F-IT-02, CP-NEG-04, TI-01, TI-05. | A5: `visualizacion-ruta.test.js`. Ampliación frontend: carga de ruta, dibujo de polilínea y manejo de respuestas sin rutas o errores HTTP. | Aprobado en las suites automatizadas identificadas. Las pruebas verifican la normalización de geometrías y el manejo de errores. Los componentes simulados no sustituyen la evidencia visual del mapa completo en un teléfono. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-3, OE-4 | RF-10 (Must) | Puntaje y nivel de riesgo asociados a cada alternativa y presentados en la aplicación. | SEG-7 — Riesgo de las rutas. | 2 | B-IT-09, E2E-MAN-01. | A5: `rutas-alternativas.integration.test.js` y flujo manual en teléfono. | Parcial. Se prueba la generación y el orden de alternativas. Falta evidencia visual específica que muestre el puntaje y nivel de riesgo de cada ruta en la aplicación móvil. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-4 | RF-12 (Must) | Aplicación móvil Expo/React Native, mapa nativo, controles táctiles y comunicación con el backend. | SEG-139 — Aplicación móvil. | 2 | E2E-MAN-01, TI-01, TI-02, TI-03, TI-04, TI-05, TU-24, TU-25 a TU-32. | A5: flujo manual en teléfono. Ampliación frontend: `mapa-riesgo-native.test.tsx`, configuración de API, componentes compartidos y hook de esquema de color. | Parcialmente acreditado. Las pruebas automatizadas verifican componentes, configuración, ubicación, carga de datos y cálculo de ruta en el frontend. El flujo completo fue realizado manualmente, pero no se adjuntó captura o video fechado en el paquete de evidencias. | PR #37 y posteriores integraciones en `main`: #40, #45 y #49. Sin PR individual de HU identificado ni tag Hito 3 verificado. |
| OE-3, OE-4 | RF-11 (Should) | Servicio de interpretación de rutas, contexto enviado al proveedor de IA y validación de respuestas. | SEG-46 — Integración de IA. | 2 | B-UT-04, B-UT-07, B-UT-11, B-UT-17, B-UT-18, B-IT-03. | A5: pruebas de contexto, interpretación, servicio OpenAI, solicitud, validación de respuesta e integración de interpretación. | Aprobado en pruebas automatizadas con mocks y respuestas controladas. Se verifica el manejo de respuestas y errores, pero no se demuestra disponibilidad permanente del proveedor externo. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-3 | RF-09, RF-10 (Must) | Endpoint de alternativas, perfiles de navegación, cálculo y métricas de las rutas. | SEG-2 — Consulta de rutas de menor riesgo. | 2 | B-UT-12, B-UT-16, B-IT-04, B-IT-09. | A5: pruebas de perfiles, algoritmo Yen y generación de alternativas. | Aprobado en pruebas automatizadas. El sistema puede generar hasta tres alternativas y devolver una cantidad menor cuando la red no ofrece recorridos válidos y suficientemente diferenciados. | PR #37, integración de Sprint 2 en `main`. Sin PR individual de HU identificado. |
| OE-2, OE-3 | RF-03, RF-04 (Must) | `zonas-riesgo.service`; delimitación de zonas y radio aplicado alrededor de concentraciones delictuales. | BUG SEG-144 — Zonas de riesgo incorrectas. | 2 | F-UT-07, verificación funcional. | A5: `zonas-proximidad.test.js`. Acta de Sprint 2 registra el ajuste para evitar que las circunferencias se extiendan sobre el agua. | Corregido según la revisión de Sprint 2. No se identificó una prueba de regresión independiente que reproduzca específicamente el defecto original. | PR #37, integración de Sprint 2 en `main`. Sin PR individual del bug identificado. |
| OE-3 | RF-09, RF-10 (Must) | `ruta.service`; A* con MinHeap, Yen, perfiles de navegación, cálculo de rutas alternativas y filtros de similitud. | SEG-6 — Mejoramiento de rutas alternativas. | 3 | B-UT-01, B-UT-09, B-UT-12, B-UT-15, B-UT-16, B-IT-09. | A5: suites de A*, MinHeap, perfiles, algoritmo principal, Yen y alternativas. Evidencias EV-BE-01 a EV-BE-04. | Implementado y respaldado por pruebas automatizadas aprobadas. Se generan hasta tres rutas y se descartan alternativas redundantes o demasiado similares. No se dispone de una medición consolidada de todos los escenarios comparativos de A1. | Integraciones posteriores en `main`: PR #40, #45 y #49. Sin PR individual de HU identificado ni tag Hito 3 verificado. |
| OE-4 | RF-12 (Must) | Interfaz móvil, presentación de rutas, estados de carga/error y selector de preferencias. | SEG-9 — Mejoramiento de interfaz de usuario. | 3 | F-UT-01, F-UT-02, F-UT-06, F-IT-02, E2E-MAN-01; pruebas complementarias de componentes. | A5: pruebas de capas y visualización. Acta Hito 3 describe controles táctiles, reorganización móvil y estados de consulta. | Implementada y respaldada por pruebas automatizadas. No existe un caso automatizado individual para cada mejora visual ni evidencia audiovisual versionada de todos los escenarios. | Integraciones posteriores en `main`: PR #40, #45 y #49. Sin PR individual de HU identificado ni tag Hito 3 verificado. |
| OE-4 | RF-12 (Must) | Backend desplegado en Render, configuración Expo EAS y APK Android de prueba. | SEG-8 — Despliegue de RutaSegura. | 3 | E2E-MAN-01. | Acta Hito 3 y `docs/DESPLIEGUE.md` registran instalación del APK preview en dispositivo físico, conexión al backend publicado y consulta de rutas. | Implementado y validado en entorno de prueba. No equivale a publicación en Google Play o App Store. A5 confirma el flujo manual, pero falta incorporar evidencia audiovisual fechada. | Integraciones posteriores en `main`: PR #40, #45 y #49. Sin PR individual de HU identificado ni tag Hito 3 verificado. |
| OE-1, OE-2, OE-3 | RF-03, RF-05, RF-09 (Must) | Modelo híbrido de riesgo: 70 % temporal y 30 % histórico; dentro del componente temporal, 70 % zonas y 30 % delitos aislados. | BUG SEG-183 — Cálculo de riesgo temporal e histórico. | 3 | B-UT-08, B-UT-10, B-UT-14, B-IT-06, F-UT-03. | A5: `modelo-riesgo-hibrido.test.js`, `riesgo-service.test.js`, `interseccion-riesgo.test.js`, `riesgo-red.integration.test.js` y pruebas de concentración frontend. Evidencia EV-BE-06. | Corregido y respaldado por pruebas automatizadas aprobadas. La fórmula corresponde al modelo propio de RutaSegura y no se presenta como metodología oficial externa. | Integraciones posteriores en `main`: PR #40, #45 y #49. Sin PR individual del bug identificado ni tag Hito 3 verificado. |

---

## 3. Trazabilidad de requerimientos no funcionales

Los requerimientos no funcionales se relacionan con los componentes que intervienen en su cumplimiento y con las verificaciones que permiten comprobarlos.

Las pruebas funcionales no sustituyen las mediciones específicas de seguridad, rendimiento o usabilidad.

| Objetivo | Requerimiento | Modelo / elemento | HU relacionada | Caso de prueba | Evidencia | Resultado real | PR / tag |
|---|---|---|---|---|---|---|---|
| Transversal | RNF-01 — Seguridad (Must). Rechazo controlado de entradas inválidas y ausencia de exposición de información sensible. | Validación de parámetros y respuestas HTTP; configuración de secretos mediante variables de entorno; manejo controlado de errores. | SEG-5, SEG-46, SEG-8. | CP-NEG-01 a CP-NEG-04. No existe un caso dedicado que cubra el escenario completo de seguridad ni un escaneo incorporado. | A5: casos negativos y documentación de despliegue. No se adjunta reporte de escáner de seguridad. | Parcial. Existen validaciones y manejo de errores respaldados por pruebas automatizadas. No se ha demostrado el escenario completo de seguridad mediante escaneo y verificación de exposición de información sensible. | Sin PR específico de seguridad ni tag Hito 3 verificado. |
| Transversal | RNF-02 — Eficiencia (Must). Mapa p95 ≤ 5 s; rutas p95 ≤ 20 s; errores < 1 %; cinco usuarios concurrentes. | Caché en memoria con estrategia Cache-Aside y TTL de 24 horas, consultas por BBOX, red peatonal y cálculo de rutas. | SEG-41, SEG-44, SEG-45, SEG-6, SEG-8. | B-UT-02 verifica expiración de caché. No existe un caso de carga ejecutado para medir p95, tasa de errores o concurrencia. | A5: `cache-ttl.test.js`. Acta Hito 3 registra el funcionamiento de la caché y TTL de 24 horas. No se adjunta benchmark. | Pendiente. La caché está implementada y se verifica su expiración, pero no se dispone de mediciones de rendimiento con cinco usuarios concurrentes. | Sin PR específico de prueba de carga ni tag Hito 3 verificado. |
| Transversal | RNF-03 — Usabilidad (Must). Al menos cuatro de cinco participantes deben completar las cuatro tareas sin ayuda. | Interfaz móvil, mapa, selección de puntos, presentación de alternativas y preferencias. | SEG-4, SEG-5, SEG-9, SEG-139. | E2E-MAN-01 y sesiones exploratorias con usuarios. | A1 y A2 describen sesiones exploratorias realizadas con entre tres y cuatro participantes. Se registraron observaciones cualitativas sobre ubicación directa, comodidad de uso y dificultades de interacción. No se adjunta una planilla por participante y tarea. | Parcial. Las sesiones exploratorias entregaron comentarios favorables sobre la ubicación directa y la experiencia general. Una persona mayor presentó algunas dificultades de interacción. No se registró formalmente el cumplimiento de las cuatro tareas ni se puede calcular el indicador de cuatro de cinco participantes. | Sin PR específico de evaluación de usabilidad ni tag Hito 3 verificado. |
| Transversal | RNF-04 — Confiabilidad de la información (Must). El 100 % de los casos controlados debe presentar los registros y filtros esperados. | API de delitos, datos georreferenciados, filtros horarios, zonas de riesgo y red peatonal. | SEG-10, SEG-11, SEG-3, SEG-41, SEG-43. | B-IT-01, B-IT-02, B-IT-05, B-IT-06, B-UT-10, F-UT-03, F-UT-04. | A5: pruebas de endpoints, filtros, red peatonal, riesgo de segmentos y concentración/horarios. | Parcial. Las pruebas controladas están aprobadas. No demuestran una correspondencia geográfica exacta de cada delito con su coordenada ni una validación integral de todos los registros originales. | PR #20, PR #37 y tag `Sprint-1-Final`. Sin PR individual de RNF identificado. |

---

## 4. Trazabilidad de pruebas complementarias del frontend

Además del inventario base de A5, se incorporaron o modificaron cinco archivos de pruebas frontend. En conjunto contienen 30 pruebas automatizadas; 17 fueron agregadas durante la última ampliación.

La última ejecución general informada del frontend registró 30 suites aprobadas y 124 pruebas aprobadas.

Los identificadores EV permiten agrupar la evidencia por archivo de prueba y evitar duplicar capturas para cada caso individual.

| Evidencia | Casos relacionados | Archivo | Requerimientos / HU relacionados | Resultado |
|---|---|---|---|---|
| EV-FE-01 | TI-01 a TI-07 | `frontend/tests/integracion/mapa-riesgo-native.test.tsx` | RF-04, RF-06, RF-07, RF-08, RF-10 y RF-12; SEG-4, SEG-5, SEG-129 y SEG-139. | 14 pruebas. Incluye carga de datos, cálculo y visualización de ruta, permisos GPS, errores de carga, respuestas vacías, errores al calcular rutas, cambio de perfil, búsqueda sin resultados y detalle de zonas. |
| EV-FE-02 | TI-08 | `frontend/tests/unitarias/mapa-riesgo-web.test.tsx` | Compatibilidad del cliente web, fuera del alcance de entrega móvil del MVP. | 2 pruebas. Verifica carga diferida del mapa web y manejo de errores de importación. No constituye validación del mapa móvil. |
| EV-FE-03 | TU-24 | `frontend/tests/unitarias/mapa-api.test.ts` | RF-12; configuración de conexión del frontend con el backend. | 2 pruebas. Verifica selección de URL local y URL pública según entorno. No demuestra por sí sola disponibilidad de la API publicada. |
| EV-FE-04 | TU-25 a TU-31 | `frontend/tests/unitarias/shared-components.test.tsx` | RF-12; componentes compartidos de la aplicación móvil. | 9 pruebas. Verifica temas, componentes visuales, fuentes, espacios, contenido plegable, enlaces externos, insignias y navegación. |
| EV-FE-05 | TU-32 | `frontend/tests/unitarias/use-color-scheme-native.test.tsx` | RF-12; presentación de la interfaz móvil según el esquema de color. | 3 pruebas. Verifica la reexportación del esquema nativo claro, oscuro y no especificado. |

### 4.1. Evidencias complementarias del backend

Las siguientes referencias agrupan las ejecuciones de las suites principales de algoritmos, riesgo y caché.

| Evidencia | Caso / suite | Archivo | Requerimiento relacionado | Verificación |
|---|---|---|---|---|
| EV-BE-01 | B-UT-01 | `a-star.test.js` | RF-09; SEG-6 y SEG-45. | Búsqueda A*, perfiles, conectividad, heurística y comportamiento del grafo. |
| EV-BE-02 | B-UT-09 | `min-heap.test.js` | RF-09; SEG-6 y SEG-45. | Inserción, actualización y extracción ordenada del MinHeap. |
| EV-BE-03 | B-UT-16 | `ruta-yen.test.js` | RF-09; SEG-2 y SEG-6. | Generación y ordenamiento de caminos alternativos mediante Yen. |
| EV-BE-04 | B-UT-15 | `ruta-algoritmo-principal.test.js` | RF-09; SEG-45 y SEG-6. | Uso de A* y MinHeap en el cálculo principal por perfil. |
| EV-BE-05 | B-UT-06 | `grafo-riesgo-por-arista.test.js` | RF-03 y RF-09; SEG-43 y SEG-44. | Cálculo del riesgo por arista y utilización del riesgo en el grafo. |
| EV-BE-06 | B-UT-10 | `modelo-riesgo-hibrido.test.js` | RF-03; SEG-11 y BUG SEG-183. | Agrupación, coordenadas coincidentes y ponderación de los componentes temporal e histórico. |
| EV-BE-07 | B-UT-02 | `cache-ttl.test.js` | RF-02; SEG-41 y RNF-02. | Vigencia y expiración de la caché. |

**Consideración sobre la evidencia:** las referencias EV identifican los grupos que deben conservarse en `docs/pruebas/evidencias/`. La existencia de una ejecución local aprobada no implica que su captura o log se encuentre ya incorporado al repositorio, fechado y asociado a un commit.

---

## 5. Requerimientos y objetivos no cumplidos o parcialmente acreditados

Esta sección mantiene visibles los aspectos que no alcanzaron su meta o que no cuentan con evidencia suficiente. Los estados no se presentan como cumplidos cuando existe solamente una implementación o una prueba parcial.

| Elemento | Estado al cierre | Motivo / evidencia faltante |
|---|---|---|
| OE-1 — Meta de tres fuentes independientes | No alcanzado. | Se utilizaron dos fuentes independientes: SIED Territorial y OpenStreetMap. Overpass API permite consultar OpenStreetMap y no se contabiliza como una tercera fuente. |
| OE-1 — Correspondencia exacta de coordenadas | Pendiente de comprobación integral. | Los 1.948 registros almacenados tienen valores de coordenadas, pero no se ha verificado individualmente su correspondencia exacta con cada delito de los archivos originales. |
| OE-2 — Reconocimiento de zonas de riesgo por usuarios | Sin medición cuantitativa. | No se dispone de resultados registrados por participante para determinar si identificó correctamente los sectores de mayor riesgo. |
| OE-3 — Comparación cuantitativa de escenarios de rutas | Parcial. | Se probaron los algoritmos y la generación de alternativas, pero no se incorporó un conjunto consolidado de escenarios con resultados comparativos para todas las métricas de A1. |
| RF-07 — Búsqueda de direcciones | Sin trazabilidad funcional completa. | TI-06 verifica el estado vacío cuando no se obtienen resultados. No demuestra una búsqueda exitosa ni la correspondencia correcta entre dirección y coordenadas. Tampoco se identificó una HU asociada. |
| RF-08 — Selección de origen y destino | Parcial. | Existen pruebas de componentes y de mapa nativo. F-UT-05 requiere revisión porque define una función auxiliar en el test en lugar de importar la implementación productiva. |
| RNF-01 — Seguridad | Parcial. | Existen validaciones y pruebas negativas funcionales, pero no un reporte formal de escaneo ni una verificación completa de exposición de información sensible. |
| RNF-02 — Eficiencia | Pendiente. | La caché TTL de 24 horas está implementada, pero no se dispone de mediciones p95, tasa de errores ni prueba de cinco usuarios concurrentes. |
| RNF-03 — Usabilidad | Parcial. | Se realizaron sesiones exploratorias con entre tres y cuatro participantes, pero no se documentó el cumplimiento individual de las cuatro tareas ni se alcanzó la muestra formal de cinco participantes definida en A2. |
| RNF-04 — Confiabilidad de datos | Parcial. | Las pruebas controladas están aprobadas, pero no acreditan la correspondencia individual de todos los registros originales con sus coordenadas. |
| E2E-MAN-01 — Flujo manual en dispositivo | Realizado, evidencia pendiente de incorporación. | El equipo confirmó la ejecución manual del flujo móvil. Falta adjuntar una captura o grabación fechada que respalde el recorrido completo. |
| Aprobación de historias por stakeholder | No verificable en este paquete. | Se dispone de identificadores y referencias de historias, pero no se adjuntó evidencia individual de aprobación de cada HU desde Jira. |
| PR individual por historia | No identificado para la mayoría de las HU. | Los PR #20, #37, #40, #45 y #49 corresponden principalmente a integraciones de cambios en `main`; no se presentan como PR individuales de cada historia. |
| Tag Hito 3 | No verificado en remoto. | No se encontró una referencia remota verificable del tag `hito3` en los antecedentes revisados. |

---

## 6. Trazabilidad de riesgos

Los riesgos se relacionan con los objetivos y requerimientos cuya funcionalidad, exactitud o calidad pueden verse afectados.

Los riesgos R-01 a R-04 corresponden a los registros principales de la matriz. R-05 y R-06 incorporan limitaciones técnicas identificadas en A2 que también deben mantenerse consideradas en el registro de riesgos A9.

| Riesgo | Qué amenaza | Objetivo / requerimiento afectado | Mitigación o respuesta | Estado real |
|---|---|---|---|---|
| R-01 — Coordenadas no asociadas individualmente a cada delito | La integridad espacial del análisis, la ubicación de los delitos y la generación de zonas de riesgo. | OE-1, OE-2; RF-01, RF-03, RF-04 y RNF-04. | Documentar el procedimiento de obtención y asociación de coordenadas. Diferenciar entre disponer de coordenadas y demostrar su correspondencia exacta con cada registro. | Abierto como limitación. Los registros tienen coordenadas, pero no se ha comprobado individualmente la correspondencia exacta entre cada delito y su coordenada. |
| R-02 — Cobertura limitada de datos georreferenciados | El alcance territorial de los mapas de riesgo y de las rutas generadas. | OE-1, OE-2, OE-3; RF-01, RF-02, RF-04 y RF-09. | Acotar el MVP a los sectores urbanos de Viña del Mar, Valparaíso y Concón, donde se dispone de información para la implementación. | Mitigado mediante el control de alcance. La cobertura continúa limitada a las tres comunas consideradas. |
| R-03 — Metodología de cálculo de riesgo no validada externamente | La validez e interpretación de los puntajes, zonas y rutas recomendadas. | OE-1, OE-2, OE-3; RF-03, RF-04 y RF-09. | Documentar la metodología como un modelo propio de RutaSegura y no atribuirla a una institución externa. | Abierto como riesgo residual. No se dispone de validación externa de una fórmula oficial; los resultados deben interpretarse según el modelo propio implementado. |
| R-04 — Representación o ubicación incorrecta de zonas de riesgo | La exactitud visual de las zonas, especialmente cuando los radios se extienden sobre áreas no correspondientes, como el agua. | OE-2; RF-03 y RF-04. | Ajustar la representación y el radio de 75 metros alrededor de puntos de mayor concentración delictual. | Corregido según la revisión de Sprint 2. No se identificó una prueba de regresión independiente que reproduzca específicamente el defecto original. |
| R-05 — Red peatonal no disponible en Supabase | La disponibilidad de la red y el cálculo de rutas cuando los segmentos necesarios no se encuentran almacenados. | OE-1, OE-3; RF-02 y RF-09. | Mantener cargada y disponible la red peatonal correspondiente al alcance territorial del MVP. Considerar la recuperación automática desde Overpass como mejora futura. | Limitación vigente. No existe recuperación automática mediante Overpass cuando la red peatonal requerida no está disponible en Supabase. |
| R-06 — Solicitudes simultáneas ante una caché vacía | El tiempo de respuesta y la eficiencia de las consultas de red cuando varias solicitudes requieren simultáneamente información no almacenada. | OE-1, OE-3; RF-02, RF-09 y RNF-02. | Utilizar la caché Cache-Aside con TTL de 24 horas y mantener identificadas las consultas por comuna y BBOX. | Riesgo técnico residual. La caché está implementada, pero no existe coordinación Single-Flight para evitar solicitudes simultáneas duplicadas durante una carga inicial. Además, no se dispone de una prueba de carga que cuantifique su impacto. |

---

## 7. Integración en Git y tags

Las siguientes referencias permiten identificar las integraciones de cambios asociadas a los sprints. Cuando no se dispone de un PR individual por historia, se indica expresamente que la referencia corresponde a la integración general del sprint.

| Hito | Referencia | Fecha | Uso en la trazabilidad |
|---|---|---|---|
| Cierre de Sprint 1 | PR #20; commit `8390a8a`; tag `Sprint-1-Final`. | 08-09-2026 | Integración de las funcionalidades de Sprint 1 en `main` y tag disponible para identificar esa versión. |
| Revisión funcional de Sprint 2 | Acta de Review; commit `b618bab` en `develop`. | 20-10-2026 | Referencia de los cambios presentes en `develop` durante la revisión funcional. No representa la fecha de integración de esos cambios en `main`. |
| Integración de Sprint 2 en `main` | PR #37; commit `2192af3`. | 11-11-2026 | Integración posterior de los cambios de Sprint 2 en la rama principal. |
| Integraciones posteriores | PR #40 y PR #45. | Sin fecha individual incorporada en esta matriz. | Integraciones asociadas a los cambios posteriores de Sprint 3. |
| Integración posterior más reciente registrada | PR #49; commit `0f08f8f`. | 23-11-2026 | Referencia de integración posterior en `main` correspondiente al estado más reciente registrado en los antecedentes revisados. |
| Tag de Hito 3 | `hito3`. | No encontrado en las referencias remotas revisadas. | No se cuenta con una referencia remota verificable del tag. No se afirma que las filas de Sprint 3 estén incluidas en esa etiqueta. |

### 7.1. Criterios de interpretación de las referencias Git

- Los PR #20, #37, #40, #45 y #49 se registran como integraciones de cambios en `main`, no como PR individuales de cada HU.
- El PR #25 se vincula directamente con SEG-3 por su relación con la rama y el contenido del filtro horario.
- Para las demás historias se indica expresamente cuando no se dispone de un PR individual identificado.
- El commit `b618bab` se conserva como referencia de revisión en `develop`, no como evidencia de integración en `main`.
- El único tag remoto identificado en los antecedentes revisados es `Sprint-1-Final`. No se presenta `hito3` como existente o publicado mientras no haya una referencia verificable.

---

## 8. Controles de integridad de la trazabilidad

Los siguientes controles permiten comprobar que los elementos del proyecto se encuentren relacionados y que los casos pendientes permanezcan visibles.

| Control | Criterio | Estado al cierre |
|---|---|---|
| Requerimientos funcionales sin HU asociada | Todos deben tener una HU o una justificación explícita. | Pendiente: RF-07 no tiene HU identificada. |
| Requerimientos sin caso de prueba | Todos deben contar con un caso o declarar su falta de verificación. | Pendiente: RF-07 no cuenta con una prueba que demuestre una búsqueda exitosa. RNF-01 y RNF-02 no cuentan con escaneo de seguridad ni prueba de carga. |
| Casos de prueba sin requerimiento asociado | Debe ser 0, salvo pruebas de regresión justificadas. | En revisión: las pruebas principales están relacionadas con los requerimientos y HU indicados. Las pruebas de compatibilidad web se mantienen como soporte y no como validación de entrega móvil. |
| HU marcadas como completadas sin aprobación del stakeholder | Deben contar con evidencia de aceptación. | No verificable en este paquete: no se adjuntó evidencia individual de aprobación para cada HU. |
| Requerimientos sin elemento de modelo identificado | Debe ser 0. | Las filas funcionales identifican servicios, módulos o componentes. La correspondencia con diagramas específicos de A7 debe cotejarse al cerrar arquitectura. |
| HU sin Sprint identificado | Debe ser 0, salvo requerimientos sin HU. | RF-07 permanece sin HU y Sprint identificado. Las demás HU incluidas en la matriz tienen Sprint registrado. |
| Riesgos sin objetivo o requerimiento amenazado | Debe ser 0. | R-01 a R-06 están vinculados con objetivos y requerimientos afectados. R-05 y R-06 deben conservarse también en el registro formal de A9. |
| Pruebas sin evidencia reproducible | Deben contar con salida, fecha y commit asociado. | Parcial: se dispone de resultados de ejecuciones automatizadas, pero aún debe incorporarse el paquete de evidencias versionado y vincular las ejecuciones con el hash correspondiente. |
| Historias sin PR o commit individual | Deben tener referencia verificable o declarar que solo se dispone de integración general. | Parcial: existen PR de integración de sprint, pero no se identificó un PR individual para la mayoría de las historias. |
| Tag de Hito 3 | Debe existir una etiqueta remota verificable sobre el commit de cierre. | Pendiente: no se encontró el tag remoto `hito3` en los antecedentes revisados. |

---

## 9. Relación con los demás artefactos

La matriz utiliza información de los documentos A1, A2, A3, A5, A6, A7, A8 y A9 para conservar la relación entre objetivos, requerimientos, implementación, validación y control de versiones.

| Artefacto | Relación con A4 |
|---|---|
| A1 — Objetivos | Proporciona OE-1 a OE-4, sus metas, líneas base y resultados obtenidos. |
| A2 — Requerimientos | Proporciona RF-01 a RF-12, RNF-01 a RNF-04, sus prioridades y alcance del MVP. |
| A3 — Historias de usuario | Proporciona las HU, sus criterios de aceptación, sprints y aprobaciones del stakeholder. |
| A5 — Pruebas | Proporciona los casos, niveles de prueba, resultados, reportes y evidencias de ejecución. |
| A6 — Seguridad y eficiencia | Debe aportar los resultados del escaneo de seguridad y de las pruebas de carga relacionados con RNF-01 y RNF-02. |
| A7 — Arquitectura | Permite relacionar los requerimientos con componentes, servicios, datos y diagramas del sistema. |
| A8 — Repositorio | Aporta ramas, commits, PR, tags y documentación de despliegue. |
| A9 — Riesgos y deuda técnica | Mantiene los riesgos relacionados con objetivos y requerimientos, incluyendo probabilidad, impacto, nivel, mitigación y contingencia. |

La trazabilidad se considera documentada cuando cada requerimiento tiene una relación identificable con su componente de implementación, historia de usuario, sprint, pruebas, evidencia y referencia de integración. Cuando alguno de esos elementos no está disponible, se registra como pendiente o no verificable en lugar de asumir su cumplimiento.