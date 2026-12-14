import React from "react";
import { act, findByText, render } from "../mocks/render";

let mockClientLoadError = false;
jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("../../src/components/mapa/web/MapaRiesgoCliente", () => ({
  __esModule: true,
  ...(mockClientLoadError ? (() => { throw new Error("Leaflet no disponible"); })() : {}),
  default: () => require("react").createElement("main", null, "Mapa web cargado"),
}));

import MapaRiesgoWeb from "../../src/components/mapa/web/MapaRiesgo.web";

describe("MapaRiesgo web", () => {
  beforeEach(() => {
    mockClientLoadError = false;
  });

  it("registra un error de carga y conserva el estado de espera", async () => {
    mockClientLoadError = true;
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = render(<MapaRiesgoWeb />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(logError).toHaveBeenCalledWith("Error cargando mapa web:", expect.any(Error));
    expect(findByText(app.root, "Cargando mapa...")).toBeTruthy();
    logError.mockRestore();
  });

  it("muestra el estado de carga y monta el cliente cuando la importación termina", async () => {
    const app = render(<MapaRiesgoWeb />);
    expect(findByText(app.root, "Cargando mapa...")).toBeTruthy();

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(findByText(app.root, "Mapa web cargado")).toBeTruthy();
  });
});
