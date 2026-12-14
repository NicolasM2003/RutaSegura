import React from "react";

jest.mock("react-leaflet", () => ({ Circle: "Circle", CircleMarker: "CircleMarker", Marker: "Marker", Polyline: "Polyline", Popup: "Popup" }));
jest.mock("leaflet", () => ({ divIcon: (options: unknown) => ({ options }) }));

import { CapaDelitos, CapaRedPeatonal, CapaZonasRiesgo, LeyendaMapa } from "../../src/components/mapa/web/CapasMapa.web";

const children = (element: React.ReactElement<any>) => React.Children.toArray(element.props.children) as React.ReactElement<any>[];
const collectText = (node: any): string[] => {
  if (node == null || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  return React.Children.toArray(node).flatMap((child: any) => React.isValidElement(child) ? collectText(child.props.children) : [String(child)]);
};

describe("capas cartográficas web", () => {
  it("filtra vías inválidas y asigna estilo peatonal según categoría", () => {
    const lines = children(CapaRedPeatonal({
      comunaRedPeatonal: "Concón",
      redPeatonal: [
        { id_osm: 1, categoria_peatonal: "exclusiva", geometria: [{ latitud: "-33", longitud: "-71" }, { latitud: "x", longitud: "0" }, { latitud: -34, longitud: -72 }] },
        { id_osm: 2, categoria_peatonal: "compartida", geometria: [{ latitud: -33, longitud: -71 }] },
        { id_osm: 3, geometria: null },
      ],
    }));
    expect(lines).toHaveLength(1);
    expect(lines[0].props.positions).toEqual([[-33, -71], [-34, -72]]);
    expect(lines[0].props.pathOptions).toMatchObject({ color: "#2563eb", weight: 3 });
    expect(collectText(lines[0].props.children)).toEqual(expect.arrayContaining(["Concón", "Sin nombre", "No informada"]));
  });

  it("dibuja buffers de zona con color, etiqueta, radio alternativo y omite centros inválidos", () => {
    const zone = { id_zona: 1, comuna: "Viña", latitud: "-33", longitud: "-71", nivel: "Alto", cantidad_delitos: 4, puntajeFinal: 7, metodo_agrupacion: "coordenadas_reportadas_identicas",
      geometria_zona: { radio_metros: 90, centros: [{ latitud: -33.1, longitud: -71.1 }, { latitud: "bad", longitud: -71 }] } };
    const [circle] = children(CapaZonasRiesgo({ zonas: [zone, { ...zone, latitud: "bad" }], zoom: 15 }));
    expect(circle.type).toBe("Circle");
    expect(circle.props.center).toEqual([-33.1, -71.1]);
    expect(circle.props.radius).toBe(90);
    expect(circle.props.pathOptions).toMatchObject({ color: "#dc2626", fillOpacity: 0.26, weight: 2 });
    expect(collectText(circle.props.children)).toEqual(expect.arrayContaining(["RIESGO ALTO", "Zona formada por dos coordenadas reportadas idénticas"]));
    const defaults = children(CapaZonasRiesgo({ zonas: [{ latitud: -33, longitud: -71, nivel: "otro" }], zoom: 10 }))[0];
    expect(defaults.props.radius).toBe(45);
    expect(defaults.props.pathOptions.color).toBe("#9ca3af");
  });

  it("representa delitos válidos y rellena los datos ausentes en el popup", () => {
    const markers = children(CapaDelitos({ delitos: [
      { id: "a", latitud: "-33", longitud: "-71", fecha: null, rango_horario: "", grupo_delito: "Robo" },
      { id: "b", latitud: "NaN", longitud: "-71" },
    ] }));
    expect(markers).toHaveLength(1);
    expect(markers[0].props.center).toEqual([-33, -71]);
    expect(collectText(markers[0].props.children)).toEqual(expect.arrayContaining(["No informada", "No informado", "Robo"]));
  });

  it("publica leyenda de capas y significado de sus colores", () => {
    expect(collectText(LeyendaMapa())).toEqual(expect.arrayContaining([
      "Información del mapa", "Concentración de delitos", "Verde: 1 delito.", "Amarillo: 2 delitos.",
      "Rojo: 3 o más delitos.", "Representa coordenadas reportadas, no ubicaciones físicas exactas.",
    ]));
  });
});
