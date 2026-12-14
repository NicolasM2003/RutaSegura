import React from "react";
import { findByText, render } from "../mocks/render";

jest.mock("react-native", () => require("../mocks/react-native"));
jest.mock("expo-router/ui", () => {
  const React = require("react");
  const host = (name: string) => (props: any) => React.createElement(name, props, props.children);
  return { Tabs: host("Tabs"), TabList: host("TabList"), TabTrigger: host("TabTrigger"), TabSlot: host("TabSlot") };
});

import AppTabs, { CustomTabList, TabButton } from "../../src/components/app-tabs.web";

describe("navegación web", () => {
  it("construye pestañas Home/Explore y sus rutas", () => {
    const app = render(<AppTabs />);
    const triggers = app.root.findAllByType("TabTrigger");
    expect(triggers.map((tab) => ({ name: tab.props.name, href: tab.props.href, asChild: tab.props.asChild }))).toEqual([
      { name: "home", href: "/", asChild: true }, { name: "explore", href: "/explore", asChild: true },
    ]);
    expect(findByText(app.root, "Home")).toBeTruthy();
    expect(findByText(app.root, "Explore")).toBeTruthy();
    expect(app.root.findByType("TabSlot").props.style.height).toBe("100%");
  });

  it("mantiene los controles de tab accesibles para el router y oculta visualmente su lista", () => {
    const app = render(<CustomTabList testID="router-tabs"><span>tabs</span></CustomTabList>);
    const list = app.root.findByType("div");
    expect(list.props.accessible).toBe(false);
    expect(list.props["data-testid"]).toBe("router-tabs");
    const button = render(<TabButton accessibilityRole="tab" selected>Elegir</TabButton>);
    const pressable = button.root.findByType("button");
    expect(pressable.props.role).toBe("tab");
    expect(findByText(button.root, "Elegir")).toBeTruthy();
  });
});
