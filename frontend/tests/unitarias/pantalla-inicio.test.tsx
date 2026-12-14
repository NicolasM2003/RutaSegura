import React from "react";
import { findByRole, findByText, press, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 4, bottom: 3, left: 0, right: 0 }) }));

import PantallaInicio from "../../src/components/mapa/PantallaInicio.native";

describe("PantallaInicio", () => {
  it("requiere elegir una preferencia antes de continuar y entrega la seleccionada", () => {
    const onContinuar = jest.fn();
    const onOmitir = jest.fn();
    const app = render(<PantallaInicio onContinuar={onContinuar} onOmitir={onOmitir} />);

    const continuar = findByRole(app.root, "button", /Continuar/);
    expect(continuar.props.disabled).toBe(true);
    press(findByRole(app.root, "radio", /Equilibrada/));
    expect(findByRole(app.root, "radio", /Equilibrada/).props["aria-checked"]).toBe(true);
    expect(findByRole(app.root, "button", /Continuar/).props.disabled).toBe(false);
    press(findByRole(app.root, "button", /Continuar/));
    expect(onContinuar).toHaveBeenCalledWith("equilibrada");
    expect(onOmitir).not.toHaveBeenCalled();
  });

  it("permite cambiar la selección y omitir usando el callback separado", () => {
    const onContinuar = jest.fn();
    const onOmitir = jest.fn();
    const app = render(<PantallaInicio onContinuar={onContinuar} onOmitir={onOmitir} />);
    press(findByRole(app.root, "radio", /Más rápida/));
    press(findByRole(app.root, "radio", /Más segura/));
    expect(findByRole(app.root, "radio", /Más segura/).props["aria-checked"]).toBe(true);
    expect(findByRole(app.root, "radio", /Más rápida/).props["aria-checked"]).toBe(false);
    press(findByRole(app.root, "button", /Omitir por ahora/));
    expect(onOmitir).toHaveBeenCalledTimes(1);
    expect(onContinuar).not.toHaveBeenCalled();
    expect(findByText(app.root, /¿Qué tipo de ruta prefieres\?/)).toBeTruthy();
  });
});
