import React from "react";
import { act, findByRole, findByText, press, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 20, bottom: 16, left: 0, right: 0 }) }));
import ControlesMapa from "../../src/components/mapa/native/ControlesMapa.native";

const props = (overrides: Partial<React.ComponentProps<typeof ControlesMapa>> = {}) => ({
  origen: null, destino: null, modoSeleccion: null, instruccionRuta: "",
  onElegirOrigen: jest.fn(), onElegirDestino: jest.fn(), onCambiarPuntos: jest.fn(),
  comuna: null, onComuna: jest.fn(), horario: "20:00 - 23:59", onHorario: jest.fn(),
  perfilRuta: "menor_riesgo", onPerfilRuta: jest.fn(), cargando: false,
  cargandoRuta: false, resultadoDisponible: false, error: null, estadoUbicacion: null,
  cargandoUbicacion: false, onSolicitarUbicacion: jest.fn(),
  onBuscarDireccion: jest.fn().mockResolvedValue([]), onSeleccionarDireccion: jest.fn(),
  ...overrides,
});

describe("ControlesMapa nativo", () => {
  it("abre el planificador y permite elegir origen, comuna, horario y perfil", () => {
    const p = props();
    const app = render(<ControlesMapa {...p} />);
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    expect(findByText(app.root, "Tu ruta, más segura.")).toBeTruthy();
    expect(findByText(app.root, "Primero selecciona un origen")).toBeTruthy();
    press(findByRole(app.root, "button", /Seleccionar en el mapa/));
    expect(p.onElegirOrigen).toHaveBeenCalledTimes(1);
    press(findByRole(app.root, "button", /COMUNA/));
    press(findByRole(app.root, "button", "Concón"));
    expect(p.onComuna).toHaveBeenCalledWith("Concón");
    press(findByRole(app.root, "button", /HORARIO/));
    press(findByRole(app.root, "button", "04:00 - 07:59"));
    expect(p.onHorario).toHaveBeenCalledWith("04:00 - 07:59");
    press(findByRole(app.root, "button", /Ruta seleccionada/));
    press(findByRole(app.root, "button", "Más rápida"));
    expect(p.onPerfilRuta).toHaveBeenCalledWith("mas_rapida");
  });

  it("busca una dirección, normaliza la consulta, muestra distancia y entrega la selección", async () => {
    const resultado = { etiqueta: "Plaza Victoria", latitud: -33.04, longitud: -71.62, distanciaMetros: 1250 };
    const p = props({ onBuscarDireccion: jest.fn().mockResolvedValue([resultado]) });
    const app = render(<ControlesMapa {...p} />);
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Buscar por dirección/));
    const input = app.root.findByProps({ "aria-label": "Dirección para buscar" });
    expect(findByRole(app.root, "button", "Buscar dirección").props.disabled).toBe(true);
    act(() => input.props.onChange({ currentTarget: { value: "  Plaza Victoria  " } }));
    await act(async () => { findByRole(app.root, "button", "Buscar dirección").props.onClick(); await Promise.resolve(); });
    expect(p.onBuscarDireccion).toHaveBeenCalledWith("Plaza Victoria", "origen");
    expect(findByText(app.root, /1\.3 km del punto de referencia/)).toBeTruthy();
    press(findByRole(app.root, "button", /Plaza Victoria/));
    expect(p.onSeleccionarDireccion).toHaveBeenCalledWith("origen", resultado);
    expect(app.root.findAllByProps({ role: "dialog" })).toHaveLength(0);
  });

  it("muestra resultados vacíos y errores del servicio de direcciones", async () => {
    const p = props({ onBuscarDireccion: jest.fn().mockRejectedValue(new Error("Servicio no disponible")) });
    const app = render(<ControlesMapa {...p} />);
    press(findByRole(app.root, "button", "Abrir planificador de ruta"));
    press(findByRole(app.root, "button", /Buscar por dirección/));
    const input = app.root.findByProps({ "aria-label": "Dirección para buscar" });
    act(() => input.props.onChange({ currentTarget: { value: "Calle 1" } }));
    await act(async () => { findByRole(app.root, "button", "Buscar dirección").props.onClick(); await Promise.resolve(); });
    expect(findByText(app.root, "Servicio no disponible")).toBeTruthy();
  });

  it("se expande automáticamente con puntos completos y permite iniciar una ruta nueva", () => {
    const p = props({ origen: { latitud: -33, longitud: -71 }, destino: { latitud: -34, longitud: -72 }, resultadoDisponible: true });
    const app = render(<ControlesMapa {...p}><span>Resultado de prueba</span></ControlesMapa>);
    expect(findByText(app.root, "Resultado de prueba")).toBeTruthy();
    press(findByRole(app.root, "button", "Eliminar ruta y comenzar una nueva"));
    expect(p.onCambiarPuntos).toHaveBeenCalledTimes(1);
  });
});
