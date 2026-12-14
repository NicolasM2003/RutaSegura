import React from "react";
import TestRenderer, { act, type ReactTestInstance } from "react-test-renderer";

export function render(element: React.ReactElement) {
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => { renderer = TestRenderer.create(element); });
  return {
    root: renderer.root,
    update(next: React.ReactElement) { act(() => renderer.update(next)); },
    unmount() { act(() => renderer.unmount()); },
  };
}

export function textContent(node: ReactTestInstance | string | number): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return node.children.map((child) => textContent(child as ReactTestInstance | string)).join("");
}

export function findByRole(root: ReactTestInstance, role: string, name?: RegExp | string) {
  const matchName = (value: string) => !name || (typeof name === "string" ? value === name : name.test(value));
  return root.find((node) => {
    const implicitRole = node.type === "button" ? "button" : node.type === "input" && node.props.type === "checkbox" ? "checkbox" : undefined;
    const label = node.props?.["aria-label"] ?? textContent(node);
    return (node.props?.role ?? implicitRole) === role && matchName(label);
  });
}

export function findByText(root: ReactTestInstance, text: RegExp | string) {
  const match = (value: string) => typeof text === "string" ? value === text : text.test(value);
  const matches = root.findAll((node) => typeof node.type === "string" && match(textContent(node)));
  if (!matches.length) throw new Error(`Text not found: ${String(text)}`);
  return matches.sort((a, b) => textContent(a).length - textContent(b).length)[0];
}

export function press(node: ReactTestInstance) {
  act(() => node.props.onClick?.());
}

export { act };
