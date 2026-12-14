import React from "react";
import { findByRole, findByText, press, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("@/global.css", () => ({}));
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  default: { View: require("../mocks/react-native").View },
  FadeIn: { duration: () => ({}) },
  Easing: { elastic: () => ({}) },
  Keyframe: class { duration() { return this; } withCallback(callback: Function) { this.callback = callback; return this; } },
}));
jest.mock("expo-image", () => ({ Image: require("../mocks/react-native").Image }));
jest.mock("expo-symbols", () => ({ SymbolView: (props: any) => require("react").createElement("span", props) }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 9, bottom: 5, left: 2, right: 3 }) }));
jest.mock("expo-web-browser", () => ({
  openBrowserAsync: jest.fn().mockResolvedValue(undefined),
  WebBrowserPresentationStyle: { AUTOMATIC: "automatic" },
}));
jest.mock("expo-router", () => ({
  Link: ({ children, ...props }: any) => require("react").createElement("a", props, children),
  usePathname: () => mockRouter.pathname,
}));

import { Colors, Fonts, Spacing, BottomTabInset, MaxContentWidth } from "../../src/constants/theme";
import { ThemedText } from "../../src/components/themed-text";
import { ThemedView } from "../../src/components/themed-view";
import { HintRow } from "../../src/components/hint-row";
import { Collapsible } from "../../src/components/ui/collapsible";
import { ExternalLink } from "../../src/components/external-link";
import { WebBadge } from "../../src/components/web-badge";
import AppTabs from "../../src/components/app-tabs";
import ExploreScreen from "../../src/app/explore";
import { setColorScheme, setPlatform } from "../mocks/react-native";
import { useTheme } from "../../src/hooks/use-theme";

function ThemeProbe() {
  const theme = useTheme();
  return <span>{theme.background}</span>;
}

var mockRouter = { pathname: "/" };
jest.mock("expo-router/unstable-native-tabs", () => {
  const React = require("react");
  const Trigger = ({ children, name }: any) => React.createElement("trigger", { name }, children);
  Trigger.Label = ({ children }: any) => React.createElement("label", null, children);
  Trigger.Icon = (props: any) => React.createElement("icon", props);
  const NativeTabs = ({ children, ...props }: any) => React.createElement("tabs", props, children);
  NativeTabs.Trigger = Trigger;
  return { NativeTabs };
});

describe("componentes compartidos", () => {
  afterEach(() => {
    setColorScheme("light");
    setPlatform("ios");
    delete process.env.EXPO_OS;
  });

  it("expone tokens de tema y aplica colores y estilos a texto y vistas", () => {
    expect(Colors.light.background).toBe("#ffffff");
    expect(Colors.dark.background).toBe("#000000");
    expect(Fonts.mono).toBe("ui-monospace");
    expect(Spacing.three).toBe(16);
    expect(BottomTabInset).toBe(50);
    expect(MaxContentWidth).toBe(800);
    setColorScheme("dark");
    const app = render(<ThemedView type="backgroundElement"><ThemedText type="title" themeColor="textSecondary">Tema</ThemedText></ThemedView>);
    const text = app.root.find((node) => node.type === "span" && node.children.includes("Tema"));
    expect(text.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: Colors.dark.textSecondary })]));
    const view = app.root.find((node) => node.type === "div" && Array.isArray(node.props.style));
    expect(view.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ backgroundColor: Colors.dark.backgroundElement })]));
  });

  it("muestra los valores predeterminados de HintRow y permite sobrescribirlos", () => {
    const defaults = render(<HintRow />);
    expect(findByText(defaults.root, "Try editing")).toBeTruthy();
    expect(findByText(defaults.root, "app/index.tsx")).toBeTruthy();
    const custom = render(<HintRow title="Paso 2" hint={<b>Elegir perfil</b>} />);
    expect(findByText(custom.root, "Paso 2")).toBeTruthy();
    expect(findByText(custom.root, "Elegir perfil")).toBeTruthy();
  });

  it("abre y cierra Collapsible al alternar su encabezado", () => {
    const app = render(<Collapsible title="Detalles"><ThemedText>Contenido desplegado</ThemedText></Collapsible>);
    expect(app.root.findAll((node) => node.children.includes("Contenido desplegado"))).toHaveLength(0);
    const heading = findByRole(app.root, "button", /Detalles/);
    press(heading);
    expect(findByText(app.root, "Contenido desplegado")).toBeTruthy();
    press(heading);
    expect(app.root.findAll((node) => node.type === "span" && node.children.includes("Contenido desplegado"))).toHaveLength(0);
  });

  it("abre enlaces externos en navegador interno solo en nativo", async () => {
    const browser = require("expo-web-browser").openBrowserAsync as jest.Mock;
    const app = render(<ExternalLink href="https://docs.example">Documentación</ExternalLink>);
    const link = app.root.findByType("a");
    const preventDefault = jest.fn();
    process.env.EXPO_OS = "ios";
    await link.props.onPress({ preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(browser).toHaveBeenCalledWith("https://docs.example", { presentationStyle: "automatic" });
    expect(browser).toHaveBeenCalledTimes(1);
  });

  it("elige el recurso de insignia según el esquema de color", () => {
    setColorScheme("light");
    const light = render(<WebBadge />);
    const lightImage = light.root.findByType("img").props.source;
    setColorScheme("dark");
    const dark = render(<WebBadge />);
    const darkImage = dark.root.findByType("img").props.source;
    expect(darkImage).not.toBe(lightImage);
    expect(findByText(dark.root, /v\d/)).toBeTruthy();
  });

  it("usa la paleta del sistema y cae a la paleta clara si el esquema no está especificado", () => {
    setColorScheme("dark");
    const dark = render(<ThemeProbe />);
    expect(dark.root.findByType("span").children.join("")).toBe(Colors.dark.background);
    setColorScheme("unspecified");
    const fallback = render(<ThemeProbe />);
    expect(fallback.root.findByType("span").children.join("")).toBe(Colors.light.background);
  });

  it("calcula fuentes e inset según la plataforma", () => {
    setPlatform("android");
    let androidTheme: typeof import("../../src/constants/theme");
    jest.isolateModules(() => { androidTheme = require("../../src/constants/theme"); });
    expect(androidTheme!.BottomTabInset).toBe(80);
    expect(androidTheme!.Fonts.sans).toBe("normal");

    setPlatform("web");
    let webTheme: typeof import("../../src/constants/theme");
    jest.isolateModules(() => { webTheme = require("../../src/constants/theme"); });
    expect(webTheme!.BottomTabInset).toBe(0);
    expect(webTheme!.Fonts.mono).toBe("var(--font-mono)");
  });

  it("oculta las pestañas en inicio y configura etiquetas e iconos del navegador nativo", () => {
    const app = render(<AppTabs />);
    const tabs = app.root.findByType("tabs");
    expect(tabs.props.hidden).toBe(true);
    expect(tabs.props.backgroundColor).toBe(Colors.light.background);
    expect(app.root.findAllByType("trigger").map((tab) => tab.props.name)).toEqual(["index", "explore"]);
    expect(findByText(app.root, "Home")).toBeTruthy();
    expect(findByText(app.root, "Explore")).toBeTruthy();
    mockRouter.pathname = "/explore";
    const otherRoute = render(<AppTabs />);
    expect(otherRoute.root.findByType("tabs").props.hidden).toBe(false);
    expect(otherRoute.root.findByType("tabs").props.indicatorColor).toBe(Colors.light.backgroundElement);
  });

  it("presenta las secciones explorables y muestra la insignia en web", () => {
    setPlatform("web");
    const app = render(<ExploreScreen />);
    expect(findByText(app.root, "Explore")).toBeTruthy();
    expect(findByText(app.root, /starter app includes example/)).toBeTruthy();
    press(findByRole(app.root, "button", /File-based routing/));
    expect(findByText(app.root, /two screens/)).toBeTruthy();
    expect(findByText(app.root, /src\/app\/index\.tsx/)).toBeTruthy();
    press(findByRole(app.root, "button", /Android, iOS, and web support/));
    press(findByRole(app.root, "button", /^Images/));
    expect(findByText(app.root, /v\d/)).toBeTruthy();
    const selectImages = app.root.findAllByType("img");
    expect(selectImages.length).toBeGreaterThanOrEqual(3);
  });
});
