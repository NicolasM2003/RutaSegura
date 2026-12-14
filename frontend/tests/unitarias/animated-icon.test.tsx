import React from "react";
import { act, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("@/global.css", () => ({}));
jest.mock("expo-image", () => ({ Image: require("../mocks/react-native").Image }));
jest.mock("expo-splash-screen", () => ({ hideAsync: jest.fn().mockResolvedValue(undefined) }));
jest.mock("react-native-worklets", () => ({ scheduleOnRN: (callback: Function, ...args: any[]) => callback(...args) }));
jest.mock("react-native-reanimated", () => {
  class MockKeyframe {
    callback?: Function;
    duration() { return this; }
    withCallback(callback: Function) { this.callback = callback; return this; }
  }
  return {
    __esModule: true,
    default: { View: require("../mocks/react-native").View },
    Easing: { elastic: () => ({}) },
    Keyframe: MockKeyframe,
  };
});

import { AnimatedIcon, AnimatedSplashOverlay } from "../../src/components/animated-icon";

describe("componentes animados", () => {
  it("oculta el splash nativo tras layout y desmonta el overlay al terminar la animación", async () => {
    const splash = require("expo-splash-screen").hideAsync as jest.Mock;
    const app = render(<AnimatedSplashOverlay />);
    const initialView = app.root.find((node) => typeof node.props.onLayout === "function");
    await act(async () => { initialView.props.onLayout(); await Promise.resolve(); });
    expect(splash).toHaveBeenCalledTimes(1);
    const animatedView = app.root.find((node) => node.props.entering?.callback);
    act(() => animatedView.props.entering.callback(true));
    expect(app.root.findAll((node) => node.props.entering?.callback)).toHaveLength(0);
  });

  it("renderiza el icono con el brillo, fondo y logo", () => {
    const app = render(<AnimatedIcon />);
    expect(app.root.findAllByType("img")).toHaveLength(2);
    expect(app.root.findAll((node) => node.type === "div" && node.props.entering).length).toBe(3);
  });
});
