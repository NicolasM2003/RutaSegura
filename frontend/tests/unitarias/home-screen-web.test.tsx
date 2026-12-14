import React from "react";
import { findByText, render } from "../mocks/render";

jest.mock("leaflet/dist/leaflet.css", () => ({}));
jest.mock("../../src/components/mapa/web/MapaRiesgo.web", () => ({
  __esModule: true,
  default: () => require("react").createElement("main", null, "Mapa web de RutaSegura"),
}));

import HomeScreenWeb from "../../src/app/index.web";

it("conecta la ruta web de inicio con el componente de mapa", () => {
  const app = render(<HomeScreenWeb />);
  expect(findByText(app.root, "Mapa web de RutaSegura")).toBeTruthy();
});
