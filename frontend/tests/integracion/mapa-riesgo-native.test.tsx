import React from "react";
import { act, findByRole, findByText, press, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 20, bottom: 16, left: 0, right: 0 }) }));
jest.mock("react-native-maps", () => {
  const React = require("react");
  class MapViewMock extends React.Component {
    animateToRegion = jest.fn();
    fitToCoordinates = jest.fn();
    render() { return React.createElement("MapView", this.props, this.props.children); }
  }
  return { __esModule: true, default: MapViewMock, PROVIDER_GOOGLE: "google", Circle: "Circle", Marker: "Marker", Polyline: "Polyline" };
});
jest.mock("expo-location", () => ({
  Accuracy: { Balanced: "balanced" },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

import MapaRiesgo from "../../src/components/mapa/native/MapaRiesgo.native";
import { CapaZonasRiesgo, type ElementoMapa } from "../../src/components/mapa/native/CapasMapa.native";

const zona = { id_zona: 9, latitud: -33.0245, longitud: -71.5518, nivel: "Alto", cantidad_delitos: 2, puntajeFinal: 6.4 };
const respuesta = (data: unknown, ok = true, status = 200) => ({ ok, status, json: async () => ({ data }) });
const esperarEfectos = async () => act(async () => {
  for (let i = 0; i < 6; i += 1) await Promise.resolve();
});

describe("MapaRiesgo nativo", () => {
  const location = require("expo-location");
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/geografia?")) return respuesta([zona]);
      if (url.includes("/api/delitos?")) return respuesta([{ id: 1, latitud: -33.0245, longitud: -71.5518, grupo_delito: "Robo", rango_horario: "20:00 - 23:59" }]);
      if (url.includes("/api/rutas/alternativas?")) return {
        ok: true, status: 200, json: async () => ({ encontrada: true, rutas: [{ perfil_ruta: "menor_riesgo", es_ruta_principal: true, geometria: [[-33.02, -71.55], ["bad", -71.5], [-33.03, -71.54]], distancia_metros: 1300 }] }),
      };
      return respuesta([]);
    }) as jest.Mock;
    location.requestForegroundPermissionsAsync.mockResolvedValue({ status: "granted" });
    location.hasServicesEnabledAsync.mockResolvedValue(true);
    location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: -33.024, longitude: -71.551 } });
  });

  it("carga zonas y delitos, selecciona dos puntos del mapa y dibuja la ruta de API", async () => {
    const app = render(<MapaRiesgo perfilInicial="menor_riesgo" />);
    await esperarEfectos();
    expect((global.fetch as jest.Mock).mock.calls.filter(([url]) => String(url).includes("/api/geografia?")).length).toBe(3);
    expect((global.fetch as jest.Mock).mock.calls.some(([url]) => String(url).includes("/api/delitos?"))).toBe(true);
    const map = app.root.findByType("MapView");
    expect(map.props["accessibilityLabel"]).toBe("Mapa de RutaSegura, centrado en Viña del Mar");
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Seleccionar en el mapa/));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.0243, longitude: -71.5516 } } }));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.019, longitude: -71.548 } } }));
    await esperarEfectos();
    const routeRequest = (global.fetch as jest.Mock).mock.calls.find(([url]) => String(url).includes("/api/rutas/alternativas?"));
    expect(routeRequest).toBeTruthy();
    expect(String(routeRequest?.[0])).toContain("perfil_ruta=menor_riesgo");
    expect(app.root.findAllByType("Polyline").some((line) => line.props.coordinates?.length === 2)).toBe(true);
    expect(app.root.findAllByType("Marker").some((marker) => marker.props.title === "Origen")).toBe(true);
  });

  it("expone la denegación del permiso de ubicación y permite continuar con selección manual", async () => {
    location.requestForegroundPermissionsAsync.mockResolvedValue({ status: "denied" });
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    const button = findByRole(app.root, "button", "Usar mi ubicación actual");
    await act(async () => { await button.props.onClick(); });
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, /Permiso denegado/)).toBeTruthy();
    expect(location.hasServicesEnabledAsync).not.toHaveBeenCalled();
  });

  it("usa la ubicación actual como origen cuando el permiso y los servicios están disponibles", async () => {
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    await act(async () => { await findByRole(app.root, "button", "Usar mi ubicación actual").props.onClick(); });
    expect(location.getCurrentPositionAsync).toHaveBeenCalledWith({ accuracy: "balanced" });
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, /Ubicación actual establecida como origen/)).toBeTruthy();
    expect(app.root.findByType("MapView").findAllByType("Marker").some((marker) => marker.props.title === "Mi ubicación")).toBe(true);
  });

  it.each([
    ["servicios apagados", "Activa la ubicación del dispositivo", async () => { location.hasServicesEnabledAsync.mockResolvedValue(false); }],
    ["coordenadas inválidas", "No se obtuvo una ubicación válida", async () => { location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: NaN, longitude: -71 } }); }],
  ])("maneja %s sin fijar un origen", async (_case, message, configure) => {
    await configure();
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    await act(async () => { await findByRole(app.root, "button", "Usar mi ubicación actual").props.onClick(); });
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, new RegExp(message))).toBeTruthy();
    expect(app.root.findByType("MapView").findAllByType("Marker").some((marker) => marker.props.title === "Origen")).toBe(false);
  });

  it("muestra los errores arrojados por el servicio de ubicación", async () => {
    location.requestForegroundPermissionsAsync.mockRejectedValue(new Error("GPS sin respuesta"));
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    await act(async () => { await findByRole(app.root, "button", "Usar mi ubicación actual").props.onClick(); });
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, /GPS sin respuesta/)).toBeTruthy();
  });

  it("muestra el error HTTP de la carga inicial y siempre retira el indicador de carga", async () => {
    (global.fetch as jest.Mock).mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/delitos?")) return respuesta([], false, 503);
      return respuesta([]);
    });
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, /Error del backend \(HTTP 503\)/)).toBeTruthy();
    expect(app.root.findAll((node) => node.type === "span" && node.children.includes("Actualizando información del mapa…"))).toHaveLength(0);
  });

  it("usa el mensaje alternativo cuando falla la carga con un valor que no es Error", async () => {
    (global.fetch as jest.Mock).mockRejectedValue("fallo de red");
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, "No se pudieron cargar zonas y delitos.")).toBeTruthy();
  });

  it("mantiene las capas vacías cuando la API responde sin data", async () => {
    (global.fetch as jest.Mock).mockImplementation(async () => respuesta(undefined));
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    expect(app.root.findAllByType("Marker")).toHaveLength(0);
    expect(app.root.findAllByType("Polyline")).toHaveLength(0);
  });

  it("muestra estado de error cuando el backend no encuentra rutas alternativas", async () => {
    (global.fetch as jest.Mock).mockImplementation(async (input: RequestInfo | URL) =>
      String(input).includes("/api/rutas/alternativas?")
        ? { ok: true, status: 200, json: async () => ({ encontrada: false, message: "Sin recorridos para esos puntos", rutas: [] }) }
        : respuesta([zona]),
    );
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Seleccionar en el mapa/));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.0243, longitude: -71.5516 } } }));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.019, longitude: -71.548 } } }));
    await esperarEfectos();
    expect((global.fetch as jest.Mock).mock.calls.map(([url]) => String(url))).toEqual(expect.arrayContaining([expect.stringContaining("/api/rutas/alternativas?")]));
    expect(findByText(app.root, /No pudimos calcular las rutas/)).toBeTruthy();
    expect(app.root.findAllByType("Polyline")).toHaveLength(0);
  });

  it("muestra errores HTTP al calcular la ruta sin perder los puntos seleccionados", async () => {
    (global.fetch as jest.Mock).mockImplementation(async (input: RequestInfo | URL) =>
      String(input).includes("/api/rutas/alternativas?")
        ? { ok: false, status: 503, json: async () => ({}) }
        : respuesta([zona]),
    );
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Seleccionar en el mapa/));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.0243, longitude: -71.5516 } } }));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.019, longitude: -71.548 } } }));
    await esperarEfectos();
    expect(findByText(app.root, /No pudimos calcular las rutas/)).toBeTruthy();
    expect(findByText(app.root, "Nueva ruta")).toBeTruthy();
  });

  it("convierte un rechazo no estándar del cálculo de ruta en un mensaje legible", async () => {
    (global.fetch as jest.Mock).mockImplementation(async (input: RequestInfo | URL) =>
      String(input).includes("/api/rutas/alternativas?")
        ? Promise.reject("offline")
        : respuesta([zona]),
    );
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Seleccionar en el mapa/));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.0243, longitude: -71.5516 } } }));
    act(() => app.root.findByType("MapView").props.onPress({ nativeEvent: { coordinate: { latitude: -33.019, longitude: -71.548 } } }));
    await esperarEfectos();
    expect(findByText(app.root, /No pudimos calcular las rutas/)).toBeTruthy();
  });

  it("cambia el perfil y muestra el estado vacío de búsqueda de direcciones", async () => {
    (global.fetch as jest.Mock).mockImplementation(async (input: RequestInfo | URL) => {
      if (String(input).includes("buscar-direccion")) return respuesta([]);
      return respuesta([zona]);
    });
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Cambiar/));
    press(findByRole(app.root, "button", "Más rápida"));
    expect(findByText(app.root, "Más rápida")).toBeTruthy();
    press(findByRole(app.root, "button", /Buscar por dirección/));
    const input = app.root.findByType("input");
    act(() => input.props.onChange({ currentTarget: { value: "Avenida Perú" } }));
    await act(async () => { await findByRole(app.root, "button", "Buscar dirección").props.onClick(); });
    expect(findByText(app.root, /No se encontraron direcciones dentro de 4 km/)).toBeTruthy();
  });

  it("presenta y cierra el detalle de una zona seleccionada en el mapa", async () => {
    const app = render(<MapaRiesgo />);
    await esperarEfectos();
    const zonaMapa: ElementoMapa = {
      tipo: "zona",
      datos: { ...zona, metodo_agrupacion: "coordenadas_reportadas_identicas" },
    };
    act(() => app.root.findByType(CapaZonasRiesgo).props.onSeleccionar(zonaMapa));
    expect(findByText(app.root, "Zona de riesgo")).toBeTruthy();
    expect(findByText(app.root, /Dos coordenadas reportadas idénticas/)).toBeTruthy();
    expect(findByText(app.root, "Alto")).toBeTruthy();
    press(findByRole(app.root, "button", "Cerrar información"));
    expect(app.root.findAll((node) => node.type === "span" && node.children.includes("Zona de riesgo"))).toHaveLength(0);
  });
});
