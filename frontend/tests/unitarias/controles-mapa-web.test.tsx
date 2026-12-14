import React from "react";
import { findByRole, findByText, press, render, act } from "../mocks/render";

let mockHandlers: any = null;
const mockMap = { flyTo: jest.fn(), zoomIn: jest.fn(), zoomOut: jest.fn() };
jest.mock("react-leaflet", () => ({
  useMap: () => mockMap,
  useMapEvents: (handlers: any) => { mockHandlers = handlers; },
}));

import {
  BotonConcentracionDelitos, BotonDelitos, BotonRedPeatonal, CentrarComuna,
  ControlZoom, ControlesMapa, EstadoRedPeatonal, SelectorComuna, SelectorHorario,
  CENTROS_COMUNAS,
} from "../../src/components/mapa/web/ControlesMapa.web";

describe("controles heredados del mapa web", () => {
  beforeEach(() => { mockHandlers = null; mockMap.flyTo.mockClear(); mockMap.zoomIn.mockClear(); mockMap.zoomOut.mockClear(); });

  it("reporta el nivel de zoom al completar el evento", () => {
    const setZoom = jest.fn();
    render(<ControlZoom setZoom={setZoom} />);
    mockHandlers.zoomend({ target: { getZoom: () => 14 } });
    expect(setZoom).toHaveBeenCalledWith(14);
  });

  it("centra cada comuna conocida una sola vez y no mueve el mapa para valores desconocidos", () => {
    const app = render(<CentrarComuna comuna="Viña del Mar" />);
    const center = CENTROS_COMUNAS["Viña del Mar"];
    expect(mockMap.flyTo).toHaveBeenCalledWith([center.latitud, center.longitud], center.zoom, { duration: 0.8 });
    app.update(<CentrarComuna comuna="Viña del Mar" />);
    expect(mockMap.flyTo).toHaveBeenCalledTimes(1);
    app.update(<CentrarComuna comuna="Comuna inválida" />);
    expect(mockMap.flyTo).toHaveBeenCalledTimes(1);
    app.update(<CentrarComuna comuna="Concón" />);
    expect(mockMap.flyTo).toHaveBeenCalledTimes(2);
  });

  it("conecta los botones de acercar y alejar con el mapa", () => {
    const app = render(<ControlesMapa />);
    press(findByRole(app.root, "button", "Acercar mapa"));
    press(findByRole(app.root, "button", "Alejar mapa"));
    expect(mockMap.zoomIn).toHaveBeenCalledTimes(1);
    expect(mockMap.zoomOut).toHaveBeenCalledTimes(1);
  });

  it("emite las comunas y acepta únicamente rangos horarios permitidos", () => {
    const onComuna = jest.fn();
    const onHorario = jest.fn();
    const app = render(<><SelectorComuna comuna="Concón" onChange={onComuna} /><SelectorHorario rangoHorario="20:00 - 23:59" onChange={onHorario} /></>);
    const selects = app.root.findAllByType("select");
    expect(selects[0].props.value).toBe("Concón");
    act(() => selects[0].props.onChange({ target: { value: "Valparaíso" } }));
    act(() => selects[1].props.onChange({ target: { value: "04:00 - 07:59" } }));
    act(() => selects[1].props.onChange({ target: { value: "25:00 - 26:00" } }));
    expect(onComuna).toHaveBeenCalledWith("Valparaíso");
    expect(onHorario).toHaveBeenCalledTimes(1);
    expect(onHorario).toHaveBeenCalledWith("04:00 - 07:59");
  });

  it("cambia el texto de las capas al mostrarlas y ocultarlas", () => {
    const click = jest.fn();
    const app = render(<><BotonRedPeatonal mostrar onClick={click} /><BotonDelitos mostrar={false} onClick={click} /><BotonConcentracionDelitos mostrar={false} onClick={click} /></>);
    expect(findByText(app.root, "Ocultar red peatonal")).toBeTruthy();
    expect(findByText(app.root, "Mostrar delitos individuales")).toBeTruthy();
    const concentration = findByRole(app.root, "button", "Mostrar concentración de delitos");
    expect(concentration.props["aria-pressed"]).toBe(false);
    press(concentration);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("muestra estados de carga y error, y no renderiza una notificación inactiva", () => {
    expect(render(<EstadoRedPeatonal cargando={false} error={false} />).root.children).toHaveLength(0);
    expect(findByText(render(<EstadoRedPeatonal cargando error={false} />).root, "Cargando red peatonal...")).toBeTruthy();
    const error = render(<EstadoRedPeatonal cargando={false} error />);
    expect(findByText(error.root, "No se pudo cargar la red peatonal.")).toBeTruthy();
  });
});
