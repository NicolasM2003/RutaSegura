import React from "react";
import { render } from "../mocks/render";
import { setColorScheme } from "../mocks/react-native";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("@/global.css", () => ({}));
jest.mock("expo-image", () => ({ Image: require("../mocks/react-native").Image }));
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  default: { View: require("../mocks/react-native").View },
  Easing: { elastic: () => ({}) },
  Keyframe: class { duration() { return this; } },
}));
jest.mock("../../src/components/animated-icon.module.css", () => ({ expoLogoBackground: "expo-logo-bg" }));

import { AnimatedIcon as AnimatedIconWeb, AnimatedSplashOverlay as AnimatedSplashOverlayWeb } from "../../src/components/animated-icon.web";
import { useColorScheme as useColorSchemeNative } from "../../src/hooks/use-color-scheme";
import { useColorScheme as useColorSchemeWeb } from "../../src/hooks/use-color-scheme.web";

function SchemeProbe() {
  return <span>{`${useColorSchemeNative()}|${useColorSchemeWeb()}`}</span>;
}

describe("adaptaciones web compartidas", () => {
  it("no muestra el overlay de splash web y representa los elementos animados del icono", () => {
    expect(AnimatedSplashOverlayWeb()).toBeNull();
    const app = render(<AnimatedIconWeb />);
    expect(app.root.findAllByType("img")).toHaveLength(2);
    expect(app.root.findAll((node) => node.type === "div" && node.props.entering)).toHaveLength(3);
    expect(app.root.findByProps({ className: "expo-logo-bg" })).toBeTruthy();
  });

  it("resuelve el esquema del dispositivo desde las exportaciones nativa y web", () => {
    setColorScheme("dark");
    const app = render(<SchemeProbe />);
    expect(app.root.findByType("span").children.join("")).toBe("dark|dark");
  });
});
