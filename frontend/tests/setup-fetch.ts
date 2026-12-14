// Keep tests offline and avoid touching Expo's lazy native fetch bridge.
// Tests that exercise HTTP replace this function with explicit responses.
Object.defineProperty(globalThis, "fetch", {
  configurable: true,
  writable: true,
  value: async () => {
    throw new Error("Unexpected network request: provide an explicit fetch mock in the test.");
  },
});
