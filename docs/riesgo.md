# A9. Registro de riesgos y deuda técnica — RutaSegura

**Proyecto:** RutaSegura  
**Fecha de actualización:** 14-12-2026  
**Versión de referencia de pruebas:** `77a320d79ffaeff8e332e9d90e2c53b336a62730`  
**Estado del documento:** consolidado con los antecedentes técnicos y de pruebas disponibles en A4, A5, la matriz de riesgos de Sprint 1 y el acta de revisión de Hito 3.

---

## 1. Objetivo y alcance

Este documento consolida los riesgos que pueden afectar la operación, la confiabilidad de la información y la evolución de RutaSegura, además de las limitaciones técnicas y de validación que permanecen pendientes.

El registro diferencia cuatro situaciones que no deben confundirse:

- **Riesgo residual:** condición que todavía puede afectar al proyecto aunque se hayan aplicado medidas de mitigación.
- **Riesgo controlado o aceptado:** condición conocida que se mantiene dentro del alcance acordado, como la cobertura territorial del MVP.
- **Incidencia corregida:** defecto que ocurrió durante el desarrollo y que el equipo reportó como solucionado.
- **Deuda técnica o de validación:** mejora pendiente en código, pruebas o arquitectura. No implica necesariamente que exista un fallo activo.

El análisis cubre el backend, la red peatonal, el cálculo y la representación del riesgo, la caché y las pruebas automatizadas.

## 2. Criterios de evaluación

### 2.1. Probabilidad e impacto

Para consolidar los riesgos se utiliza la siguiente escala cualitativa:

| Valor | Probabilidad | Impacto |
|---:|---|---|
| 1 | Baja: poco probable o con controles que reducen su ocurrencia. | Bajo: efecto acotado y recuperable sin afectar una funcionalidad principal. |
| 2 | Media: puede ocurrir bajo determinadas condiciones. | Medio: afecta una funcionalidad o requiere intervención técnica. |
| 3 | Alta: condición frecuente, persistente o ya presente. | Alto: compromete información, disponibilidad o una funcionalidad principal. |

El nivel se obtiene multiplicando probabilidad por impacto:

| Resultado | Nivel |
|---:|---|
| 1–2 | Bajo |
| 3–4 | Medio |
| 6 | Alto |
| 9 | Crítico |

Las valoraciones históricas de probabilidad e impacto se conservan en la matriz de Sprint 1. El registro consolidado presenta el estado actual de cada riesgo sin asignar nuevas puntuaciones.

### 2.2. Tratamiento

- **Mitigar:** reducir la probabilidad o el impacto mediante controles técnicos o de proceso.
- **Aceptar:** mantener una condición conocida porque está dentro del alcance definido, documentando sus límites.
- **Transferir o diferir:** llevar la validación o solución a una etapa posterior, sin considerarla resuelta.
- **Corregir:** solucionar una incidencia materializada y verificar el comportamiento corregido.

## 3. Resumen del estado al cierre

| Categoría | Situación identificada | Estado |
|---|---|---|
| Integridad geográfica de los delitos | Los registros cuentan con coordenadas, pero no se comprobó individualmente la correspondencia exacta de cada delito con su coordenada. | Abierto como limitación. |
| Cobertura territorial | El MVP utiliza datos para Viña del Mar, Valparaíso y Concón. | Controlado mediante el alcance; la limitación territorial permanece. |
| Metodología de riesgo | Se implementó un modelo propio, sin validación externa de una metodología oficial. | Riesgo residual abierto. |
| Red peatonal | El cálculo habitual de rutas depende de la red persistida en Supabase y no ejecuta un fallback automático a Overpass cuando la consulta se realiza en modo `soloSupabase`. | Riesgo técnico abierto. |
| Caché | Caché en memoria con TTL de 24 horas; no se identificó mecanismo Single-Flight para solicitudes simultáneas. | Riesgo técnico abierto. |
| Visualización de zonas | Se corrigió el problema de zonas que podían extenderse sobre el agua. | Incidencia corregida; falta una prueba de regresión específica. |
| Pruebas automatizadas | 283 pruebas aprobadas en 58 suites. Se mantienen brechas de cobertura y de pruebas sobre escenarios alternativos. | Deuda de pruebas. |
| RNF de seguridad, eficiencia y usabilidad | No se realizaron escaneos formales de seguridad ni pruebas de carga. La usabilidad se revisó de forma exploratoria, sin completar el protocolo definido. | Validación pendiente. |

## 4. Registro consolidado de riesgos

Las siguientes identificaciones `RT-xx` se utilizan para el registro consolidado de cierre. Se crean para evitar confusiones con los identificadores `R-01` a `R-06` empleados en matrices de Sprint 1 y con los riesgos `R-01` a `R-04` de A4.

| ID | Riesgo | Estado al cierre |
|---|---|---|
| RT-01 | Correspondencia individual de coordenadas de delitos no verificada. | Abierto como limitación. |
| RT-02 | Metodología de cálculo del riesgo sin validación externa. | Abierto como riesgo residual. |
| RT-03 | Ausencia de red peatonal persistida en Supabase sin fallback automático en el cálculo habitual. | Abierto. |
| RT-04 | Solicitudes simultáneas pueden repetir consultas cuando la caché no contiene la clave. | Abierto. |
| RT-05 | Recurrencia de errores en la ubicación o representación de zonas de riesgo. | Incidencia corregida; falta una prueba de regresión específica. |
| RT-06 | Verificaciones no funcionales de seguridad, eficiencia y usabilidad incompletas. | Validación pendiente. |

### RT-01 — Correspondencia individual de coordenadas de delitos no verificada

**Descripción:** los registros de delitos cuentan con coordenadas, pero A4 indica que no se comprobó individualmente que cada coordenada corresponda exactamente al delito asociado. Por lo tanto, la presencia de coordenadas no demuestra por sí sola la exactitud de la relación espacial de cada registro.

**Elementos afectados:** OE-1 y OE-2; RF-01, RF-03 y RF-04. Puede influir en la ubicación de los delitos, la concentración de eventos, las zonas de riesgo y la interpretación del mapa.

**Mitigación registrada:** documentar el procedimiento utilizado para obtener y asociar coordenadas, diferenciando la completitud de los datos de la exactitud de la correspondencia.

**Contingencia propuesta:** si una revisión de muestras detecta asociaciones incorrectas, identificar y apartar los registros afectados del cálculo y de la visualización hasta corregir su georreferenciación. No presentar como verificada una correspondencia que no haya sido comprobada.

**Criterio de cierre:** disponer de una validación reproducible de la relación delito-coordenada, con muestra, método, resultado y tratamiento de registros no verificables.

### RT-02 — Metodología de cálculo del riesgo sin validación externa

**Descripción:** RutaSegura utiliza un modelo propio para ponderar el riesgo. La configuración informada considera un 70 % para el componente temporal y un 30 % para el histórico; dentro del componente temporal se utiliza un 70 % para zonas de riesgo y un 30 % para delitos aislados. Los perfiles de navegación ponderan de manera diferente el riesgo y la distancia.

La metodología no cuenta con validación externa que permita presentarla como una fórmula oficial de una institución pública. Las pruebas de software comprueban el comportamiento implementado, pero no demuestran por sí solas que los pesos representen la percepción real de seguridad o una metodología oficial.

**Elementos afectados:** OE-1, OE-2 y OE-3; RF-03, RF-04 y RF-09.

**Mitigación registrada:** documentar el modelo como metodología propia de RutaSegura y evitar atribuirlo a una institución externa. Mantener explícitos los pesos y criterios aplicados.

**Contingencia propuesta:** si una revisión técnica o una fuente oficial entrega criterios diferentes, mantener trazabilidad de la versión del modelo, evaluar el efecto de los cambios sobre zonas y rutas, actualizar la documentación y volver a ejecutar las pruebas asociadas.

**Criterio de cierre:** realizar y documentar una revisión externa o una validación metodológica con criterios definidos. Hasta entonces, los resultados deben comunicarse como estimaciones del modelo de RutaSegura y no como garantía de seguridad.

### RT-03 — Ausencia de red peatonal persistida sin fallback automático

**Descripción:** la red peatonal se obtiene desde OpenStreetMap mediante Overpass y se procesa para su persistencia en Supabase. Sin embargo, el cálculo habitual de rutas solicita segmentos con `soloSupabase: true`. Cuando Supabase no devuelve la red para el área consultada, el flujo de rutas puede recibir una red vacía; Overpass se utiliza en un flujo separado de carga u obtención y no como fallback automático dentro de esa consulta.

**Elementos afectados:** RF-02 y RF-09; construcción del grafo y cálculo de rutas.

**Mitigación registrada:** utilizar Supabase como fuente de consulta de la red persistida y disponer de un flujo separado para obtener y cargar información desde Overpass.

**Contingencia propuesta:** ante una consulta sin segmentos, devolver un estado controlado que informe que no fue posible construir una ruta para el área solicitada, registrar la comuna y el BBOX afectados y ejecutar el proceso de carga o reparación de la red. No mostrar una ruta vacía o incorrecta como si fuese un resultado válido.

**Criterio de cierre:** implementar y probar una estrategia de recuperación definida —fallback automático controlado o procedimiento operacional equivalente— y validar los escenarios de red ausente, incompleta y disponible.

### RT-04 — Consultas duplicadas ante fallos simultáneos de caché

**Descripción:** la caché de la red peatonal utiliza estructuras `Map` dentro del proceso Node.js, con TTL de 24 horas y claves que consideran la comuna y los parámetros de consulta, incluidos grupos `highway`, tipos específicos o BBOX. No se identificó un mecanismo Single-Flight que permita compartir una misma promesa de carga entre solicitudes simultáneas para una clave sin caché.

En consecuencia, varias solicitudes concurrentes tras un *cache miss* pueden repetir consultas a Supabase o al flujo de obtención de red. Además, al tratarse de una caché en memoria, sus datos se pierden al reiniciar el proceso y no se comparten entre distintas instancias.

**Elementos afectados:** rendimiento y consumo de recursos del backend, disponibilidad de Supabase y presión sobre Overpass.

**Mitigación registrada:** reutilización de datos mediante Cache-Aside, TTL de 24 horas, claves por comuna/BBOX y reintentos o pausas en el flujo de consulta a Overpass.

**Contingencia propuesta:** controlar la tasa de solicitudes y los reintentos cuando se detecten consultas repetidas o saturación; priorizar la información persistida. Para concurrencia, incorporar Single-Flight por clave. Evaluar una caché compartida o distribuida únicamente si la operación con múltiples instancias lo requiere.

**Criterio de cierre:** prueba concurrente que demuestre que varias solicitudes para una misma clave comparten una sola carga en curso, además de documentar el comportamiento al reiniciar el proceso.

### RT-05 — Recurrencia de errores en la ubicación o representación de zonas de riesgo

**Descripción:** durante el desarrollo se identificó una representación incorrecta de delitos y zonas de riesgo, incluyendo circunferencias que se extendían sobre el agua. A4 registra que se ajustó la representación y el radio de 75 metros alrededor de puntos de mayor concentración delictual. El defecto se reportó como corregido; las pruebas disponibles no incluyen un caso de regresión específico que reproduzca el comportamiento original.

**Elementos afectados:** OE-2; RF-03 y RF-04.

**Mitigación aplicada:** ajuste de la ubicación de las zonas y del radio de representación.

**Contingencia propuesta:** si reaparece una zona fuera del área terrestre esperada, revisar la geometría de origen y los parámetros de concentración, corregir el resultado y añadir un caso de regresión con coordenadas y resultado esperado.

**Criterio de cierre:** incorporar una prueba que reproduzca el escenario del defecto y demuestre que la geometría generada se mantiene dentro del resultado esperado.

### RT-06 — Verificaciones no funcionales pendientes

**Descripción:** A5 indica que no se realizó un escaneo formal de seguridad ni una prueba de carga con cinco usuarios concurrentes, medición de tiempos p95 y tasa de errores. También se realizaron sesiones exploratorias de usabilidad con entre tres y cuatro participantes. Estas sesiones no corresponden a la evaluación formal definida en A2, que considera cinco participantes y cuatro tareas, con al menos cuatro participantes completándolas sin ayuda.

**Elementos afectados:** RNF-01 Seguridad, RNF-02 Eficiencia y RNF-03 Usabilidad.

**Impacto:** alto, porque estos requerimientos no funcionales no cuentan con las verificaciones específicas definidas para evaluar su cumplimiento.

**Mitigación registrada:** existen validaciones funcionales y pruebas negativas automatizadas, además de sesiones exploratorias de usabilidad. Estas actividades no sustituyen un escaneo de seguridad, una prueba de carga ni la evaluación formal de usabilidad.

**Contingencia propuesta:** ejecutar las verificaciones pendientes y corregir los incumplimientos detectados. Mientras no se realicen, mantener estos requisitos como pendientes de validación.

**Criterio de cierre:** completar el escaneo de seguridad, ejecutar la prueba de carga con las métricas exigidas y realizar la evaluación de usabilidad con los participantes y tareas definidos en A2.

## 5. Limitaciones aceptadas y riesgos históricos

### 5.1. Cobertura territorial del MVP

El sistema se habilitó para las áreas urbanas de **Valparaíso, Viña del Mar y Concón**, que corresponden a las comunas con datos considerados para el MVP. La restricción fue utilizada para acotar el alcance y mantener las funcionalidades principales dentro de la cobertura disponible.

Esta condición se considera **controlada mediante el alcance**, no una funcionalidad pendiente del MVP. Sin embargo, el sistema no debe presentarse como si dispusiera de cobertura equivalente en otras comunas. Una ampliación territorial requiere incorporar, revisar y validar los datos y la red peatonal correspondientes.

### 5.2. Matriz histórica de Sprint 1 y correspondencia con A4

La matriz inicial de Sprint 1 registró seis riesgos. La tabla conserva sus valoraciones originales y las relaciona con el estado posterior documentado en A4.

| ID histórico | Riesgo registrado en Sprint 1 | Probabilidad inicial | Impacto inicial | Nivel inicial | Estado inicial | Tratamiento posterior |
|---|---|---|---|---|---|---|
| R-01 | No disponer de coordenadas asociadas individualmente a cada delito. | Alta | Alta | Crítico | Mitigado mediante asociación temporal uno a uno. | A4 mantiene el riesgo abierto como limitación, porque no se comprobó individualmente la correspondencia exacta de cada delito con su coordenada. Se relaciona con RT-01. |
| R-02 | Disponibilidad limitada de datos georreferenciados a Viña del Mar, Valparaíso y Concón. | Alta | Alta | Crítico | Mitigado al acotar el Sprint/MVP a las comunas disponibles. | A4 considera mitigado el riesgo mediante control de alcance; la restricción territorial permanece como limitación aceptada. |
| R-03 | La metodología de cálculo y clasificación podría no representar adecuadamente la percepción de riesgo esperada. | Media | Alta | Alto | Transferido a Sprint 2. | A4 lo mantiene como riesgo residual por falta de validación externa. Se relaciona con RT-02. |
| R-04 | Error en la visualización de delitos cercanos en el mapa. | Media | Media | Medio | Transferido a Sprint 2. | En A4 el riesgo queda descrito de manera más específica como representación incorrecta de zonas, incluyendo radios sobre el agua. Se reporta corregido y se relaciona con RT-05. |
| R-05 | Cambios en los datos disponibles o reemplazo de datos de prueba por datos reales. | Media | Alta | Alto | Mitigado mediante una estructura de datos que permite reemplazos sin rehacer el núcleo. | Se conserva como riesgo histórico mitigado; no se identificó como riesgo residual separado en A4. |
| R-06 | Necesidad de cambiar la lógica de riesgo al obtener una metodología oficial. | Media | Media | Medio | Abierto en la matriz inicial. | Se integra conceptualmente con el riesgo de metodología no validada externamente de A4 y RT-02. |

**Nota de trazabilidad:** los identificadores de Sprint 1 y los de A4 no deben asumirse como una lista idéntica sin cambios. En particular, R-04 se amplió y precisó en A4, mientras que el R-06 inicial se relaciona con la metodología de riesgo que A4 consolida en R-03.

## 6. Incidencias materializadas y corregidas

Los siguientes defectos ocurrieron durante el desarrollo y fueron reportados como corregidos por el equipo. Se documentan por separado para no confundirlos con riesgos que continúan abiertos.

| ID | Defecto | Corrección informada | Verificación relacionada | Estado |
|---|---|---|---|---|
| SEG-183 | Cálculo incorrecto del riesgo de zonas y segmentos. | Ajuste del modelo híbrido: 70 % componente temporal y 30 % histórico; dentro del temporal, 70 % zonas de riesgo y 30 % delitos aislados. | `modelo-riesgo-hibrido.test.js`, `riesgo-service.test.js`, `interseccion-riesgo.test.js` y `riesgo-red.integration.test.js`. | Corregido según el equipo. Las pruebas relacionadas están aprobadas; falta una prueba de regresión específica que reproduzca el defecto original. |
| SEG-144 | Visualización incorrecta de delitos y zonas de riesgo, incluidas circunferencias que se extendían sobre el agua. | Ajuste de la ubicación de las zonas y del radio de representación. | `concentracion-delitos.test.ts`, `capas-concentracion.test.tsx` y `visibilidad-capas.test.ts`. | Corregido según la revisión de Sprint 2. Falta una prueba de regresión específica que reproduzca el defecto original. |

## 7. Deuda técnica y de validación

La siguiente tabla organiza las mejoras técnicas y de validación identificadas. Las prioridades son propuestas para orientar el trabajo posterior.

| ID | Área | Deuda o limitación | Impacto | Prioridad propuesta | Acción de mejora |
|---|---|---|---|---|---|
| DT-01 | Datos geográficos | La correspondencia individual entre cada delito y su coordenada aún no ha sido verificada. | Puede afectar la ubicación de eventos y el análisis espacial. | Alta | Auditar la correspondencia delito-coordenada, documentar el procedimiento y marcar los registros no verificables. |
| DT-02 | Red peatonal / backend | El cálculo habitual depende de la red disponible en Supabase y no incorpora fallback automático a Overpass cuando se ejecuta en modo `soloSupabase`. | Puede impedir el cálculo de rutas para áreas sin red persistida. | Alta | Implementar recuperación controlada o un procedimiento operacional equivalente y probar red ausente, incompleta y disponible. |
| DT-03 | Caché / backend | No se identificó Single-Flight para cargas concurrentes; la caché es local al proceso y se pierde al reiniciar. | Puede duplicar consultas y no comparte resultados entre instancias. | Media | Incorporar coalescencia de solicitudes por clave y evaluar caché compartida si el despliegue escala a varias instancias. |
| DT-04 | Pruebas backend | Cobertura global de líneas de 73,35 % y cobertura de ramas de 53,45 %. Los controladores registran 40 % de líneas y 25,45 % de ramas. | Existen rutas condicionales y escenarios de controladores que no están suficientemente ejercitados. | Alta | Añadir pruebas para controladores, validaciones, respuestas de error, parámetros inválidos y caminos alternativos de servicios. |
| DT-05 | Pruebas frontend | Cobertura global de líneas de 84,6 % y ramas de 77,3 %. El mapa nativo registra 82,64 % de líneas y 78,55 % de ramas. | Permanecen estados y combinaciones de capas que podrían no estar cubiertos. | Media | Añadir pruebas para permisos, errores, estados vacíos, estados alternativos y combinaciones de capas del mapa móvil. |
| DT-06 | Calidad de pruebas | `origen-destino.test.js` define una función auxiliar dentro del propio test en vez de importar directamente la implementación productiva. | La prueba puede validar una copia de la lógica y no detectar errores del módulo real. | Media | Modificar la prueba para importar y ejecutar directamente la implementación productiva. |
| DT-07 | Regresión | Las pruebas relacionadas con SEG-183 y SEG-144 no están identificadas como regresiones independientes que reproduzcan el defecto original. | Una modificación futura podría reintroducir un comportamiento ya corregido. | Alta | Incorporar un caso de regresión específico para cada incidencia, con datos de entrada y resultado esperado. |
| DT-08 | Entorno de pruebas frontend | Se registraron advertencias de `ExpoModulesCoreJSLogger`, incluyendo mensajes `Cannot log after tests are done`, aunque las suites finalizaron aprobadas. | Puede dificultar la lectura de los resultados y ocultar problemas del cierre del entorno de pruebas. | Baja | Revisar inicialización, limpieza y cierre de módulos nativos en la configuración de Jest. |
| DT-09 | Validación no funcional | No se han realizado escaneo formal de seguridad ni prueba de carga. La usabilidad se revisó de forma exploratoria con entre tres y cuatro participantes, sin completar el protocolo de A2. | No se han completado las verificaciones definidas para RNF-01, RNF-02 y RNF-03. | Alta | Ejecutar escaneo de seguridad, prueba de carga con cinco usuarios concurrentes y evaluación de usabilidad con cinco participantes y cuatro tareas. |
| DT-10 | Cobertura heredada web | A5 contiene métricas y suites del código web, aunque el MVP vigente se centra en la aplicación móvil. | Puede generar confusión al interpretar la cobertura global como representación exclusiva del cliente móvil. | Baja | Mantener separadas las métricas web y móvil; revisar si las pruebas web deben conservarse por compatibilidad o retirarse del alcance activo. |

### 7.1. Indicadores de cobertura que respaldan la deuda de pruebas

La ejecución de pruebas tomada como referencia fue informada el 14-12-2026 y se asocia al commit `77a320d79ffaeff8e332e9d90e2c53b336a62730`.

Además de las pruebas automatizadas, el equipo confirmó la realización de un flujo E2E manual en un teléfono Android: obtener la ubicación GPS, seleccionar un destino, solicitar el cálculo y visualizar las alternativas de ruta. Esta ejecución se considera realizada según lo informado por el equipo y no se registra como una prueba pendiente.

**Resultado general de pruebas:**

| Plataforma | Suites aprobadas | Pruebas aprobadas | Pruebas fallidas |
|---|---:|---:|---:|
| Backend | 28 | 159 | 0 |
| Frontend | 30 | 124 | 0 |
| **Total** | **58** | **283** | **0** |

**Cobertura backend:**

| Indicador | Cobertura |
|---|---:|
| Sentencias | 72,64 % |
| Ramas | 53,45 % |
| Funciones | 74,83 % |
| Líneas | 73,35 % |

**Cobertura frontend:**

| Indicador | Cobertura |
|---|---:|
| Sentencias | 83,7 % |
| Ramas | 77,3 % |
| Funciones | 86,1 % |
| Líneas | 84,6 % |

Los porcentajes pertenecen a reportes de configuración y conjuntos de archivos diferentes; no se calcula una cobertura combinada entre backend y frontend. En frontend, el reporte incluye archivos de mocks, por lo que las métricas deben interpretarse según el alcance instrumentado y no como garantía de que todos los flujos reales estén cubiertos.

En backend, `src/controllers` registra 40 % de líneas, 25,45 % de ramas y 47,05 % de funciones. En frontend, el mapa nativo registra 82,64 % de líneas y 78,55 % de ramas. Estas cifras respaldan las acciones DT-04 y DT-05.

### 7.2. Verificaciones pendientes de RNF

| Requerimiento | Verificación requerida | Estado respaldado por A5 |
|---|---|---|
| RNF-01 — Seguridad | Escaneo formal, revisión de exposición de información sensible y escenarios definidos en A2. | No se ha realizado el escaneo formal. Las pruebas negativas funcionales no sustituyen este control. |
| RNF-02 — Eficiencia | Prueba con cinco usuarios concurrentes, medición de p95 y tasa de errores. | No se ha ejecutado la prueba de carga ni se han medido p95 y tasa de errores. La prueba de TTL acredita expiración de caché, no rendimiento bajo concurrencia. |
| RNF-03 — Usabilidad | Cinco participantes y cuatro tareas, registrando cumplimiento y necesidad de ayuda. | Se realizaron sesiones exploratorias con entre tres y cuatro participantes; no se completó la evaluación formal definida en A2. |

## 8. Plan de tratamiento priorizado

La siguiente secuencia es una propuesta de trabajo posterior, ordenada por impacto sobre la confiabilidad de la información y la disponibilidad de las funciones principales.

| Orden | Acción | Riesgos/deuda relacionados | Resultado esperado |
|---:|---|---|---|
| 1 | Validar la correspondencia de coordenadas de los delitos. | RT-01 / DT-01 | Comprobar una muestra de registros, identificar discrepancias y corregir las coordenadas que no correspondan. |
| 2 | Definir la recuperación ante ausencia de red peatonal en Supabase. | RT-03 / DT-02 | Probar los escenarios de red ausente, incompleta y disponible; implementar una respuesta controlada o recuperación. |
| 3 | Ejecutar las verificaciones de seguridad y carga definidas en A2. | RT-06 / DT-09 | Ejecutar el escaneo de seguridad y la prueba de carga con cinco usuarios, midiendo p95 y tasa de errores. |
| 4 | Incorporar pruebas de regresión para SEG-183 y SEG-144. | RT-05 / DT-07 | Añadir pruebas que reproduzcan los escenarios corregidos y verifiquen los resultados esperados. |
| 5 | Aumentar la cobertura de ramas de backend y del mapa móvil. | DT-04 / DT-05 | Cubrir escenarios alternativos y aumentar la cobertura de ramas. |
| 6 | Incorporar Single-Flight para consultas concurrentes. | RT-04 / DT-03 | Demostrar mediante una prueba concurrente una única carga en curso por clave. |
| 7 | Corregir las advertencias del entorno Expo y revisar pruebas heredadas web. | DT-08 / DT-10 | Reducir las advertencias de las ejecuciones Jest y definir el tratamiento de las pruebas web. |

## 9. Seguimiento y actualización del registro

El registro debe actualizarse cuando ocurra alguno de los siguientes eventos:

1. Se valide la correspondencia de coordenadas o se detecten errores en el conjunto de delitos.
2. Se implemente o cambie la estrategia de recuperación de red peatonal.
3. Se modifique la caché, el TTL, el modo de despliegue o la concurrencia del backend.
4. Se ajuste la fórmula de riesgo o los pesos de los perfiles.
5. Se corrija un defecto relacionado con el cálculo o la visualización de zonas.
6. Se ejecuten las verificaciones formales de seguridad, eficiencia o usabilidad.
7. Se incorporen nuevas comunas o fuentes de información.

Para cada actualización se debe conservar la fecha, el responsable, el cambio aplicado y el resultado de la verificación. Cuando la probabilidad o el impacto cambien, se debe registrar la valoración anterior y la nueva para mantener el historial.

## 10. Limitaciones del registro

- Las probabilidades e impactos actuales no se recalifican en la matriz consolidada porque los antecedentes disponibles solo contienen las valoraciones históricas de Sprint 1.
- Las pruebas automatizadas aprobadas verifican los casos incluidos y sus condiciones controladas. No sustituyen pruebas de carga, escaneo de seguridad ni validación externa del modelo.
- La evaluación exploratoria de usabilidad no equivale a la evaluación formal definida en A2.
- La asociación individual delito-coordenada sigue siendo una limitación hasta contar con una comprobación específica.
- La cobertura territorial permanece restringida al ámbito del MVP.

## 11. Conclusión

RutaSegura dispone de una base funcional respaldada por 283 pruebas automatizadas aprobadas en 58 suites. Sin embargo, el cierre del proyecto mantiene riesgos residuales relacionados con la exactitud de la georreferenciación, la validación externa de la metodología de riesgo y la disponibilidad de la red peatonal persistida. También existen oportunidades de mejora en la gestión de solicitudes concurrentes y en la cobertura de pruebas.

Las incidencias SEG-183 y SEG-144 fueron reportadas como corregidas, aunque se recomienda reforzar su protección mediante pruebas de regresión específicas. Por otra parte, los resultados automatizados no permiten afirmar que los requerimientos no funcionales de seguridad, eficiencia y usabilidad estén formalmente validados, ya que faltan las ejecuciones y mediciones definidas para esos controles.

En consecuencia, el proyecto cuenta con una base técnica implementada y probada en los escenarios automatizados disponibles, pero debe conservar explícitas sus limitaciones y priorizar la validación de los datos, la recuperación de la red peatonal y las pruebas no funcionales antes de ampliar su cobertura o presentar sus resultados como una garantía de seguridad.
