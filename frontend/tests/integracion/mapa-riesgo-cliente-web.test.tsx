import React from "react";
import { act, findByRole, findByText, press, render } from "../mocks/render";

const mockEvents = { handlers: [] as any[] };
const mockMap = { flyTo: jest.fn(), fitBounds: jest.fn(), getZoom: () => 13, zoomIn: jest.fn(), zoomOut: jest.fn() };
jest.mock("react-leaflet", () => {
  const React = require("react");
  return {
    MapContainer: ({ children, ...props }: any) => React.createElement("MapContainer", props, children),
    TileLayer: () => null, Circle: "Circle", CircleMarker: "CircleMarker", Marker: "Marker", Polyline: "Polyline", Popup: "Popup", Tooltip: "Tooltip",
    useMap: () => mockMap,
    useMapEvents: (handlers: any) => { mockEvents.handlers.push(handlers); },
  };
});
jest.mock("leaflet", () => ({ divIcon: (options: unknown) => ({ options }) }));

import MapaRiesgoCliente from "../../src/components/mapa/web/MapaRiesgoCliente";

const zona = { id_zona: 2, latitud: -33.024, longitud: -71.552, nivel: "Alto", cantidad_delitos: 3, puntajeFinal: 7.2 };
const json = (body: unknown, ok = true, status = 200) => ({ ok, status, json: async () => body });
const settle = async () => act(async () => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); });

describe("MapaRiesgoCliente web", () => {
  beforeEach(() => {
    mockEvents.handlers = [];
    mockMap.flyTo.mockClear();
    mockMap.fitBounds.mockClear();
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/geografia?")) return json({ data: [zona] });
      if (url.includes("/api/delitos?")) return json({ data: [{ id: 1, latitud: -33.024, longitud: -71.552, rango_horario: "20:00 - 23:59", grupo_delito: "Robo" }] });
      if (url.includes("/api/geografia/red-peatonal?")) return json({ data: [] }, false, 503);
      if (url.includes("/api/rutas/alternativas?")) return json({ encontrada: true, mensaje: "Ruta calculada", rutas: [
        { perfil_ruta: "menor_riesgo", nombre_perfil_ruta: "Más segura", geometria: [[-33.02, -71.55], ["bad", 2], [-33.03, -71.54]], distancia_metros: 1500, tiempo_estimado_minutos: 9.4, puntaje_riesgo: 2.1, nivel_riesgo: "Bajo", es_ruta_principal: true },
      ], interpretacion_ia: { disponible: true, recomendacion: { perfil_ruta: "menor_riesgo", motivo: "Menor riesgo" }, resumen_general: "Recomendación generada.", consideraciones: ["Mantén atención"] } });
      return json({ data: [] });
    }) as jest.Mock;
  });
  afterEach(() => { jest.useRealTimers(); });
  it("carga capas, toma dos puntos del mapa, solicita la ruta y muestra la recomendación", async () => {
    const app = render(<MapaRiesgoCliente />);
    await settle();
    expect((global.fetch as jest.Mock).mock.calls.filter(([url]) => String(url).includes("/api/geografia?")).length).toBe(3);
    expect(findByText(app.root, "RIESGO ALTO")).toBeTruthy();
    const clickHandler = (lat: number, lng: number) => mockEvents.handlers.slice().reverse().find((handlers) => handlers.click)?.click({ latlng: { lat, lng } });
    act(() => clickHandler(-33.0242, -71.5519));
    act(() => clickHandler(-33.02, -71.548));
    await settle();
    const request = (global.fetch as jest.Mock).mock.calls.find(([url]) => String(url).includes("/api/rutas/alternativas?"));
    expect(String(request?.[0])).toContain("origen_lat=-33.0242");
    expect(String(request?.[0])).toContain("destino_lat=-33.02");
    expect(findByText(app.root, "Alternativas de ruta")).toBeTruthy();
    expect(findByText(app.root, "Recomendación de RutaSegura")).toBeTruthy();
    expect(findByText(app.root, "Ruta calculada")).toBeTruthy();
    expect(mockMap.fitBounds).toHaveBeenCalled();
    expect(app.root.findAllByType("Polyline").some((line) => line.props.positions?.length === 2)).toBe(true);
  });

  it("rechaza elegir destino sin origen y presenta estados del navegador al solicitar geolocalización", async () => {
    const app = render(<MapaRiesgoCliente />);
    await settle();
    const locationDescriptor = Object.getOwnPropertyDescriptor(global.navigator, "geolocation");
    Object.defineProperty(global.navigator, "geolocation", { configurable: true, value: undefined });
    press(findByRole(app.root, "button", /Elegir destino en el mapa/));
    expect(findByText(app.root, "Primero establece un origen.")).toBeTruthy();
    press(findByRole(app.root, "button", "Usar mi ubicación como origen"));
    expect(findByText(app.root, /Este navegador no ofrece geolocalización/)).toBeTruthy();
    if (locationDescriptor) Object.defineProperty(global.navigator, "geolocation", locationDescriptor);
    else delete (global.navigator as any).geolocation;
  });

  it("permite cambiar preferencias y activa las capas cartográficas desde los controles", async () => {
    const app = render(<MapaRiesgoCliente />);
    await settle();
    const selects = app.root.findAllByType("select");
    act(() => selects[0].props.onChange({ target: { value: "Concón" } }));
    act(() => selects[1].props.onChange({ target: { value: "08:00 - 11:59" } }));
    act(() => selects[2].props.onChange({ target: { value: "equilibrada" } }));
    await settle();
    expect((global.fetch as jest.Mock).mock.calls.some(([url]) => String(url).includes("rango_horario=08%3A00"))).toBe(true);
    press(findByRole(app.root, "button", "Mostrar delitos individuales"));
    expect(app.root.findAllByType("CircleMarker").length).toBeGreaterThan(0);
    act(() => app.root.findAllByType("select")[1].props.onChange({ target: { value: "20:00 - 23:59" } }));
    await settle();
    press(findByRole(app.root, "button", "Mostrar concentración de delitos"));
    expect(app.root.findAllByType("Marker").length).toBeGreaterThan(0);
  });

  it("usa los límites del mapa para pedir la red y muestra el error de respuesta", async () => {
    jest.useFakeTimers();
    const app = render(<MapaRiesgoCliente />);
    await settle();
    const bboxEvents = mockEvents.handlers.slice().reverse().find((handlers) => handlers.moveend);
    act(() => bboxEvents.moveend({ target: { getBounds: () => ({ getNorth: () => -32.9, getSouth: () => -33.2, getEast: () => -71.3, getWest: () => -71.7 }) } }));
    act(() => { jest.advanceTimersByTime(400); });
    await settle();
    press(findByRole(app.root, "button", "Mostrar red peatonal"));
    await settle();
    expect((global.fetch as jest.Mock).mock.calls.some(([url]) => String(url).includes("/api/geografia/red-peatonal?comuna=Vi%C3%B1a+del+Mar"))).toBe(true);
    expect(findByText(app.root, "No se pudo cargar la red peatonal.")).toBeTruthy();
  });

  it("acepta ubicación del navegador y distingue rechazo del permiso de otros errores", async () => {
    const descriptor = Object.getOwnPropertyDescriptor(global.navigator, "geolocation");
    Object.defineProperty(global.navigator, "geolocation", { configurable: true, value: {
      getCurrentPosition: jest.fn((success: Function) => success({ coords: { latitude: -33.025, longitude: -71.553 } })),
    } });
    const app = render(<MapaRiesgoCliente />);
    await settle();
    press(findByRole(app.root, "button", "Usar mi ubicación como origen"));
    expect(findByText(app.root, "Ubicación actual establecida como origen.")).toBeTruthy();
    expect(app.root.findAllByType("CircleMarker").some((item) => item.props.center?.[0] === -33.025)).toBe(true);
    Object.defineProperty(global.navigator, "geolocation", { configurable: true, value: {
      getCurrentPosition: (_success: Function, failure: Function) => failure({ code: 1, PERMISSION_DENIED: 1 }),
    } });
    press(findByRole(app.root, "button", "Usar mi ubicación como origen"));
    expect(findByText(app.root, /Permiso de ubicación denegado/)).toBeTruthy();
    if (descriptor) Object.defineProperty(global.navigator, "geolocation", descriptor);
    else delete (global.navigator as any).geolocation;
  });
});
