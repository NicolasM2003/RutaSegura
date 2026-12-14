import React from "react";
import { findByRole, findByText, press, render, act } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 12, bottom: 8, left: 0, right: 0 }) }));

import ControlesCapas from "../../src/components/mapa/native/ControlesCapas.native";

const props = (overrides: Partial<React.ComponentProps<typeof ControlesCapas>> = {}) => ({
  zonas: true, onZonas: jest.fn(), concentraciones: false, onConcentraciones: jest.fn(),
  delitos: false, onDelitos: jest.fn(), red: false, onRed: jest.fn(), comuna: null,
  zoom: 11, cargandoUbicacion: false, onSolicitarUbicacion: jest.fn(), ...overrides,
});

describe("ControlesCapas nativo", () => {
  it("abre el panel, refleja los switches y envía cada cambio al padre", () => {
    const p = props({ red: true, comuna: "Viña del Mar", zoom: 13 });
    const app = render(<ControlesCapas {...p} />);
    press(findByRole(app.root, "button", "Configurar capas del mapa"));
    expect(app.root.findByProps({ role: "dialog" })).toBeTruthy();
    const switches = app.root.findAll((node) => node.type === "input" && node.props.type === "checkbox");
    expect(switches.map((node) => node.props.checked)).toEqual([true, false, false, true]);
    act(() => switches[1].props.onChange({ currentTarget: { checked: true } }));
    act(() => switches[2].props.onChange({ currentTarget: { checked: true } }));
    expect(p.onConcentraciones).toHaveBeenCalledTimes(1);
    expect(p.onDelitos).toHaveBeenCalledTimes(1);
    press(findByRole(app.root, "button", "Cerrar capas"));
    expect(app.root.findAllByProps({ role: "dialog" })).toHaveLength(0);
  });

  it("explica por qué la red o delitos no se muestran bajo sus requisitos", () => {
    const app = render(<ControlesCapas {...props({ red: true, delitos: true, comuna: null, zoom: 11 })} />);
    press(findByRole(app.root, "button", "Configurar capas del mapa"));
    expect(findByText(app.root, "Selecciona una comuna para cargar la red peatonal.")).toBeTruthy();
    expect(findByText(app.root, /Acerca el mapa hasta el nivel 13/)).toBeTruthy();
  });

  it("bloquea la acción de ubicación durante la carga y la habilita al terminar", () => {
    const p = props();
    const app = render(<ControlesCapas {...p} cargandoUbicacion />);
    const location = findByRole(app.root, "button", "Usar mi ubicación actual");
    expect(location.props.disabled).toBe(true);
    expect(findByText(app.root, "…")).toBeTruthy();
    app.update(<ControlesCapas {...p} />);
    press(findByRole(app.root, "button", "Usar mi ubicación actual"));
    expect(p.onSolicitarUbicacion).toHaveBeenCalledTimes(1);
  });

  it("cierra el modal desde Listo y con el evento de retroceso", () => {
    const app = render(<ControlesCapas {...props()} />);
    press(findByRole(app.root, "button", "Configurar capas del mapa"));
    press(findByRole(app.root, "button", "Listo"));
    expect(app.root.findAllByProps({ role: "dialog" })).toHaveLength(0);
    press(findByRole(app.root, "button", "Configurar capas del mapa"));
    const dialog = app.root.findByProps({ role: "dialog" });
    act(() => dialog.props.onKeyDown({ key: "Escape" }));
    expect(app.root.findAllByProps({ role: "dialog" })).toHaveLength(0);
  });
});
