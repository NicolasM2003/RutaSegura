import React from "react";
import { findByRole, findByText, press, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("../../src/components/mapa/PantallaInicio.native", () => {
  const React = require("react");
  return { __esModule: true, default: ({ onContinuar, onOmitir }: any) => React.createElement("div", null,
    React.createElement("button", { role: "button", onClick: () => onContinuar("equilibrada") }, "Elegir equilibrada"),
    React.createElement("button", { role: "button", onClick: onOmitir }, "Omitir")) };
});
jest.mock("../../src/components/mapa/native/MapaRiesgo.native", () => ({
  __esModule: true,
  default: ({ perfilInicial }: { perfilInicial: string }) => <div>Mapa con perfil {perfilInicial}</div>,
}));

import HomeScreen from "../../src/app/index";

describe("pantalla principal", () => {
  it("inicia con la elección de perfil y abre el mapa con el perfil escogido", () => {
    const app = render(<HomeScreen />);
    press(findByRole(app.root, "button", "Elegir equilibrada"));
    expect(findByText(app.root, "Mapa con perfil equilibrada")).toBeTruthy();
  });

  it("usa el perfil seguro cuando se omite la elección", () => {
    const app = render(<HomeScreen />);
    press(findByRole(app.root, "button", "Omitir"));
    expect(findByText(app.root, "Mapa con perfil menor_riesgo")).toBeTruthy();
  });
});
