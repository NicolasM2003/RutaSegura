import React from "react";
import { act, findByRole, findByText, press, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
import PanelResultados from "../../src/components/mapa/native/PanelResultados.native";

const ruta = (perfil_ruta: string, extra: Record<string, unknown> = {}) => ({
  perfil_ruta, distancia_metros: 1250, tiempo_estimado_minutos: 8.4,
  puntaje_riesgo: 2.5, nivel_riesgo: "Bajo", ...extra,
});
const base = (overrides: Partial<React.ComponentProps<typeof PanelResultados>> = {}) => ({
  origenCompleto: false, resultado: null, cargando: false, error: null,
  rutaSeleccionada: null, onSeleccionarRuta: jest.fn(), ...overrides,
});

describe("PanelResultados nativo", () => {
  it("muestra un estado vacío antes de establecer ambos puntos", () => {
    const app = render(<PanelResultados {...base()} />);
    expect(findByText(app.root, "Tu recorrido aparecerá aquí")).toBeTruthy();
  });

  it("traduce errores de conexión y errores genéricos sin mostrar detalles internos", () => {
    const connection = render(<PanelResultados {...base({ origenCompleto: true, error: "Network request failed: token" })} />);
    expect(findByText(connection.root, /No pudimos conectar con el servidor/)).toBeTruthy();
    expect(connection.root.findAll((node) => node.type === "span").some((node) => /token/.test(String(node.children)))).toBe(false);
    const generic = render(<PanelResultados {...base({ origenCompleto: true, error: "respuesta 500" })} />);
    expect(findByText(generic.root, /No pudimos calcular las rutas/)).toBeTruthy();
  });

  it("muestra progreso, avanza sus mensajes y limpia los temporizadores al desmontar", () => {
    jest.useFakeTimers();
    const app = render(<PanelResultados {...base({ cargando: true })} />);
    expect(findByText(app.root, "Calculando rutas seguras")).toBeTruthy();
    act(() => { jest.advanceTimersByTime(1100); });
    expect(findByText(app.root, "Comparando alternativas")).toBeTruthy();
    act(() => { jest.advanceTimersByTime(1500); });
    expect(findByText(app.root, "Preparando tu recomendación")).toBeTruthy();
    app.unmount();
    jest.useRealTimers();
  });

  it("presenta métricas formateadas y permite elegir una alternativa", () => {
    const onSeleccionarRuta = jest.fn();
    const resultado = { cantidad_rutas: 2, rutas: [
      ruta("menor_riesgo", { es_ruta_principal: true }),
      ruta("mas_rapida", { distancia_metros: 850, tiempo_estimado_minutos: 3.7, puntaje_riesgo: 3.1 }),
    ] };
    const app = render(<PanelResultados {...base({ origenCompleto: true, resultado, rutaSeleccionada: "menor_riesgo", onSeleccionarRuta })} />);
    expect(findByText(app.root, "1.3 km")).toBeTruthy();
    expect(findByText(app.root, "8 min")).toBeTruthy();
    expect(findByText(app.root, "Principal")).toBeTruthy();
    press(findByRole(app.root, "button", "Ver Más rápida en el mapa"));
    expect(onSeleccionarRuta).toHaveBeenCalledWith("mas_rapida");
  });

  it("muestra interpretación disponible y su recomendación; oculta el panel tras cambiar de ruta", () => {
    const resultado = {
      rutas: [ruta("menor_riesgo", { es_ruta_principal: true }), ruta("equilibrada", { puntaje_riesgo: 3.2 })],
      interpretacion_ia: {
        disponible: true, resumen_general: "Resumen del trayecto.",
        recomendacion: { perfil_ruta: "menor_riesgo", motivo: "Menor exposición." },
        consideraciones: ["Revisa el entorno al caminar."],
      },
    };
    const app = render(<PanelResultados {...base({ origenCompleto: true, resultado, rutaSeleccionada: "menor_riesgo" })} />);
    press(findByRole(app.root, "button", /Análisis de RutaSegura/));
    expect(findByText(app.root, "Resumen del trayecto.")).toBeTruthy();
    expect(findByText(app.root, /Tu selección coincide con la alternativa recomendada/)).toBeTruthy();
    expect(findByText(app.root, /Revisa el entorno al caminar/)).toBeTruthy();
    app.update(<PanelResultados {...base({ origenCompleto: true, resultado, rutaSeleccionada: "equilibrada" })} />);
    expect(app.root.findAll((node) => node.type === "span" && node.children.includes("Resumen del trayecto.")).length).toBe(0);
  });

  it("indica indisponibilidad de IA y ausencia de alternativas", () => {
    const noAlternatives = render(<PanelResultados {...base({
      origenCompleto: true, resultado: { rutas: [], interpretacion_ia: { disponible: false } },
    })} />);
    expect(findByText(noAlternatives.root, "No encontramos alternativas")).toBeTruthy();
    const noAi = render(<PanelResultados {...base({
      origenCompleto: true, resultado: { rutas: [ruta("otro", { distancia_metros: NaN, puntaje_riesgo: Infinity })], interpretacion_ia: { disponible: false } },
    })} />);
    expect(findByText(noAi.root, /El análisis inteligente no está disponible/)).toBeTruthy();
    expect(findByText(noAi.root, "—")).toBeTruthy();
  });
});
