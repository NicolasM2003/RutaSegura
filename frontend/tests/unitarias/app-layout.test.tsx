import React from "react";
import { render } from "../mocks/render";
import { setColorScheme } from "../mocks/react-native";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("expo-router", () => ({
  DarkTheme: { name: "dark-theme" }, DefaultTheme: { name: "default-theme" },
  ThemeProvider: ({ children, ...props }: any) => require("react").createElement("ThemeProvider", props, children),
}));
jest.mock("expo-splash-screen", () => ({ preventAutoHideAsync: jest.fn() }));
jest.mock("../../src/components/animated-icon", () => ({ AnimatedSplashOverlay: () => require("react").createElement("splash") }));
jest.mock("../../src/components/app-tabs", () => ({ __esModule: true, default: () => require("react").createElement("tabs") }));

import TabLayout from "../../src/app/_layout";

describe("layout raíz de la aplicación", () => {
  it("usa el tema claro por defecto y evita esconder el splash de forma prematura", () => {
    setColorScheme("light");
    const app = render(<TabLayout />);
    expect(app.root.findByType("ThemeProvider").props.value).toEqual({ name: "default-theme" });
    expect(app.root.findByType("splash")).toBeTruthy();
    expect(app.root.findByType("tabs")).toBeTruthy();
    expect(require("expo-splash-screen").preventAutoHideAsync).toHaveBeenCalled();
  });

  it("selecciona el tema oscuro cuando el dispositivo está en modo oscuro", () => {
    setColorScheme("dark");
    const app = render(<TabLayout />);
    expect(app.root.findByType("ThemeProvider").props.value).toEqual({ name: "dark-theme" });
  });
});
