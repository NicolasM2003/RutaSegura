import React from "react";
import { act, findByRole, findByText, press, render } from "../mocks/render";
jest.mock("../../src/components/mapa/web/ControlesMapa.web", () => ({
  RANGOS_HORARIOS: ["00:00 - 03:59", "04:00 - 07:59", "08:00 - 11:59", "12:00 - 15:59", "16:00 - 19:59", "20:00 - 23:59"],
  esRangoHorarioValido: (value: string) => ["00:00 - 03:59", "04:00 - 07:59", "08:00 - 11:59", "12:00 - 15:59", "16:00 - 19:59", "20:00 - 23:59"].includes(value),
}));
import UbicacionesMapaWeb from "../../src/components/mapa/web/UbicacionesMapa.web";

const props = (overrides: Partial<React.ComponentProps<typeof UbicacionesMapaWeb>> = {}) => ({
  origen: null, destino: null, modo: null, comuna: "Viña del Mar", rangoHorario: "20:00 - 23:59",
  perfilPrincipal: "menor_riesgo", alElegirModo: jest.fn(), alReiniciar: jest.fn(), alUsarMiUbicacion: jest.fn(),
  alCambiarComuna: jest.fn(), alCambiarHorario: jest.fn(), alCambiarPerfilPrincipal: jest.fn(),
  buscandoUbicacion: false, estadoUbicacion: null, buscarDireccion: jest.fn().mockResolvedValue([]),
  seleccionarDireccion: jest.fn(), ...overrides,
});

describe("panel de ubicaciones web", () => {
  it("emite comuna, horario, perfil, origen/destino y ubicación actual", () => {
    const p = props({ origen: { latitud: -33, longitud: -71 } });
    const app = render(<UbicacionesMapaWeb {...p} />);
    const selects = app.root.findAllByType("select");
    act(() => selects[0].props.onChange({ target: { value: "Concón" } }));
    act(() => selects[1].props.onChange({ target: { value: "08:00 - 11:59" } }));
    act(() => selects[2].props.onChange({ target: { value: "equilibrada" } }));
    expect(p.alCambiarComuna).toHaveBeenCalledWith("Concón");
    expect(p.alCambiarHorario).toHaveBeenCalledWith("08:00 - 11:59");
    expect(p.alCambiarPerfilPrincipal).toHaveBeenCalledWith("equilibrada");
    press(findByRole(app.root, "button", /Cambiar origen/));
    press(findByRole(app.root, "button", /Elegir destino en el mapa/));
    press(findByRole(app.root, "button", "Limpiar"));
    press(findByRole(app.root, "button", "Usar mi ubicación como origen"));
    expect(p.alElegirModo).toHaveBeenNthCalledWith(1, "origen");
    expect(p.alElegirModo).toHaveBeenNthCalledWith(2, "destino");
    expect(p.alReiniciar).toHaveBeenCalledTimes(1);
    expect(p.alUsarMiUbicacion).toHaveBeenCalledTimes(1);
  });

  it("valida la longitud mínima y busca direcciones de forma asíncrona", async () => {
    const address = { etiqueta: "Plaza Victoria", latitud: -33.04, longitud: -71.62, distanciaMetros: 1850 };
    const p = props({ buscarDireccion: jest.fn().mockResolvedValue([address]) });
    const app = render(<UbicacionesMapaWeb {...p} />);
    const input = app.root.findByProps({ "aria-label": "Dirección" });
    const search = findByRole(app.root, "button", "Buscar");
    expect(search.props.disabled).toBe(true);
    act(() => input.props.onChange({ target: { value: "  Plaza Victoria " } }));
    expect(findByRole(app.root, "button", "Buscar").props.disabled).toBe(false);
    await act(async () => { findByRole(app.root, "button", "Buscar").props.onClick(); await Promise.resolve(); });
    expect(p.buscarDireccion).toHaveBeenCalledWith("Plaza Victoria", "origen");
    expect(findByText(app.root, "Plaza Victoria")).toBeTruthy();
    expect(findByText(app.root, /1\.9 km del punto de referencia/)).toBeTruthy();
    press(findByRole(app.root, "listitem", /Plaza Victoria/));
    expect(p.seleccionarDireccion).toHaveBeenCalledWith("origen", address);
    expect(app.root.findAllByProps({ role: "list" })).toHaveLength(0);
  });

  it("muestra estado vacío, error de servicio y bloquea ubicación mientras carga", async () => {
    const p = props({ buscarDireccion: jest.fn().mockRejectedValue(new Error("Sin servicio")), buscandoUbicacion: true });
    const app = render(<UbicacionesMapaWeb {...p} />);
    expect(findByText(app.root, "Selecciona un origen para comenzar.")).toBeTruthy();
    const location = findByRole(app.root, "button", "Obteniendo ubicación...");
    expect(location.props.disabled).toBe(true);
    const input = app.root.findByProps({ "aria-label": "Dirección" });
    act(() => input.props.onChange({ target: { value: "Calle 1" } }));
    await act(async () => { findByRole(app.root, "button", "Buscar").props.onClick(); await Promise.resolve(); });
    expect(findByText(app.root, "Sin servicio")).toBeTruthy();
    const empty = render(<UbicacionesMapaWeb {...props({ buscarDireccion: jest.fn().mockResolvedValue([]), estadoUbicacion: "Estado de ubicación" })} />);
    expect(findByText(empty.root, "Estado de ubicación")).toBeTruthy();
  });
});
