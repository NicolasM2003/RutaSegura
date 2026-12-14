import React from "react";

jest.mock("react-native-maps", () => ({
  Circle: "Circle",
  Marker: "Marker",
  Polyline: "Polyline",
}));

import {
  CapaDelitos,
  CapaPuntosRuta,
  CapaRedPeatonal,
  CapaRuta,
  CapaZonasRiesgo,
  LeyendaConcentracionDelitos,
  radioZonaPorZoom,
} from "../../src/components/mapa/native/CapasMapa.native";

const elementos = (node: React.ReactNode): React.ReactElement<any>[] =>
  React.Children.toArray(node).flatMap((child: any) =>
    child?.type === React.Fragment ? elementos(child.props.children) : [child],
  ) as React.ReactElement<any>[];

const textos = (node: React.ReactNode): string[] =>
  React.Children.toArray(node).flatMap((child: any) => {
    if (typeof child === "string" || typeof child === "number") return [String(child)];
    return React.isValidElement(child) ? textos(child.props.children) : [];
  });

describe("capas nativas del mapa", () => {
  it("muestra solo marcadores correspondientes a los puntos disponibles", () => {
    const items = elementos(CapaPuntosRuta({
      ubicacion: { latitud: -33, longitud: -71 },
      origen: { latitud: -32, longitud: -70 },
      destino: null,
    }));
    expect(items).toHaveLength(2);
    expect(items.map((item) => item.props.title)).toEqual(["Mi ubicación", "Origen"]);
    expect(items[0].props.coordinate).toEqual({ latitude: -33, longitude: -71 });
    expect(items[1].props.pinColor).toBe("#2563eb");
    expect(elementos(CapaPuntosRuta({ origen: null, destino: null, ubicacion: undefined }))).toHaveLength(0);
  });

  it("filtra coordenadas inválidas y no dibuja una ruta con menos de dos puntos válidos", () => {
    const ruta = CapaRuta({ geometria: [[-33, -71], [NaN, -72], [-34, -73]] });
    expect(ruta.props.coordinates).toEqual([
      { latitude: -33, longitude: -71 }, { latitude: -34, longitude: -73 },
    ]);
    expect(CapaRuta({ geometria: [[-33, -71], [Infinity, 4]] }).props.coordinates).toEqual([]);
  });

  it("calcula radios por cada tramo de zoom", () => {
    expect([10, 10.1, 11, 12, 13, 14, 15].map(radioZonaPorZoom)).toEqual([45, 50, 50, 55, 65, 68, 72]);
  });

  it("ajusta la opacidad de zonas en niveles de zoom cercanos y lejanos", () => {
    const zona = { latitud: -33, longitud: -71, nivel: "Bajo" };
    const opacidad = [10, 11, 12, 13, 14, 15].map((zoom) => {
      const circle = elementos(CapaZonasRiesgo({ zonas: [zona], zoom, visible: true, onSeleccionar: jest.fn() }))[0];
      return circle.props.fillColor;
    });
    expect(opacidad).toEqual([
      "rgba(22, 163, 74, 0.06)", "rgba(22, 163, 74, 0.08)", "rgba(22, 163, 74, 0.11)",
      "rgba(22, 163, 74, 0.15)", "rgba(22, 163, 74, 0.2)", "rgba(22, 163, 74, 0.26)",
    ]);
  });

  it("omite zonas invisibles o con centro inválido y calcula color y radio por defecto", () => {
    expect(CapaZonasRiesgo({ zonas: [], zoom: 12, onSeleccionar: jest.fn(), visible: false })).toBeNull();
    const items = elementos(CapaZonasRiesgo({
      zonas: [
        { id_zona: 1, comuna: "Viña", latitud: "-33", longitud: "-71", nivel: "Desconocido" },
        { id_zona: 2, latitud: "n/a", longitud: "-71", nivel: "Alto" },
      ], zoom: 12, onSeleccionar: jest.fn(), visible: true,
    }));
    const circle = items.find((item) => item.type === "Circle")!;
    expect(circle.props.radius).toBe(55);
    expect(circle.props.strokeColor).toBe("#9ca3af");
    expect(circle.props.fillColor).toBe("rgba(156, 163, 175, 0.11)");
    expect(items.filter((item) => item.type === "Marker")).toHaveLength(1);
  });

  it("dibuja buffers válidos, marca zonas de origen/destino y permite desactivar selección", () => {
    const zona = {
      id_zona: 4, comuna: "Viña", latitud: -33, longitud: -71, nivel: "Alto",
      geometria_zona: { radio_metros: 90, centros: [
        { latitud: "-33.1", longitud: "-71.1" }, { latitud: "inválida", longitud: "-71" },
      ] },
    };
    const selected = elementos(CapaZonasRiesgo({
      zonas: [zona], zoom: 15, visible: true, zonaOrigenSeleccionada: "Viña:4",
      zonaDestinoSeleccionada: "Viña:4", onSeleccionar: jest.fn(), habilitarSeleccionZona: false,
    }));
    const [circle] = selected;
    expect(circle.props.center).toEqual({ latitude: -33.1, longitude: -71.1 });
    expect(circle.props.radius).toBe(90);
    expect(circle.props.strokeColor).toBe("#7c3aed");
    expect(circle.props.strokeWidth).toBe(4);
    expect(selected.some((item) => item.type === "Marker")).toBe(false);

    const origin = elementos(CapaZonasRiesgo({
      zonas: [zona], zoom: 10, visible: true, zonaOrigenSeleccionada: "Viña:4", onSeleccionar: jest.fn(),
    }));
    expect(origin[0].props.strokeColor).toBe("#2563eb");
    expect(origin[0].props.fillColor).toContain("0.32");
    expect(origin[0].props.radius).toBe(90);
  });

  it("selecciona una zona válida entregando el objeto original", () => {
    const onSeleccionar = jest.fn();
    const zona = { id_zona: 1, latitud: -33, longitud: -71, nivel: "Medio" };
    const marker = elementos(CapaZonasRiesgo({ zonas: [zona], zoom: 12, visible: true, onSeleccionar }))
      .find((item) => item.type === "Marker")!;
    marker.props.onPress();
    expect(onSeleccionar).toHaveBeenCalledWith({ tipo: "zona", datos: zona });
  });

  it("filtra delitos inválidos y al seleccionar entrega el delito completo", () => {
    const onSeleccionar = jest.fn();
    const delito = { id: 8, latitud: "-33", longitud: "-71", grupo_delito: "Robo" };
    const markers = elementos(CapaDelitos({ delitos: [delito, { ...delito, id: 9, longitud: "inválida" }], onSeleccionar }));
    expect(markers).toHaveLength(1);
    expect(markers[0].props.accessibilityLabel).toBe("Delito Robo");
    markers[0].props.onPress();
    expect(onSeleccionar).toHaveBeenCalledWith({ tipo: "delito", datos: delito });
    expect(elementos(CapaDelitos({ delitos: [{ ...delito, grupo_delito: undefined }], onSeleccionar }))[0].props.accessibilityLabel)
      .toBe("Delito sin clasificar");
  });

  it("omite segmentos sin dos puntos válidos y colorea y selecciona cada tipo de vía", () => {
    const onSeleccionar = jest.fn();
    const exclusiva = { id_osm: 1, categoria_peatonal: "exclusiva", geometria: [
      { latitud: "-33", longitud: "-71" }, { latitud: "bad", longitud: "-70" }, { latitud: -34, longitud: -72 },
    ] };
    const compartida = { id_osm: 2, categoria_peatonal: "compartida", geometria: [{ latitud: -33, longitud: -71 }] };
    const lineas = elementos(CapaRedPeatonal({ segmentos: [exclusiva, compartida], onSeleccionar }));
    expect(lineas).toHaveLength(1);
    expect(lineas[0].props.coordinates).toEqual([{ latitude: -33, longitude: -71 }, { latitude: -34, longitude: -72 }]);
    expect(lineas[0].props.strokeColor).toBe("#2563eb");
    expect(lineas[0].props.strokeWidth).toBe(3);
    lineas[0].props.onPress();
    expect(onSeleccionar).toHaveBeenCalledWith({ tipo: "segmento", datos: exclusiva });
    expect(elementos(CapaRedPeatonal({ segmentos: [{ geometria: [] }], onSeleccionar })).length).toBe(0);
  });

  it("expone una leyenda accesible para interpretar la concentración", () => {
    expect(textos(LeyendaConcentracionDelitos())).toEqual(expect.arrayContaining([
      "Concentración de delitos", "Verde: 1 delito.", "Amarillo: 2 delitos.", "Rojo: 3 o más delitos.",
      "Coordenadas reportadas; no puntos físicos exactos.",
    ]));
  });
});
