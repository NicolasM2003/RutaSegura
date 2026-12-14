import React from "react";
import { render } from "../mocks/render";
import { setColorScheme } from "../mocks/react-native";

jest.mock("react-native", () => require("../mocks/react-native"));

import { useColorScheme } from "../../src/hooks/use-color-scheme.ts";

function SchemeProbe() {
  return <span>{useColorScheme()}</span>;
}

describe("hook nativo de esquema de color", () => {
  afterEach(() => setColorScheme("light"));

  it.each(["light", "dark", "unspecified"])('reexpone el esquema nativo "%s"', (scheme) => {
    setColorScheme(scheme);
    const app = render(<SchemeProbe />);
    expect(app.root.findByType("span").children.join("")).toBe(scheme);
  });
});
