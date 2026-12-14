describe("configuración de API del mapa", () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, "__DEV__");

  afterEach(() => {
    jest.resetModules();
    if (originalDescriptor) {
      Object.defineProperty(globalThis, "__DEV__", originalDescriptor);
    } else {
      delete (globalThis as typeof globalThis & { __DEV__?: boolean }).__DEV__;
    }
  });

  it("usa la URL local en desarrollo", () => {
    Object.defineProperty(globalThis, "__DEV__", { configurable: true, value: true });
    jest.isolateModules(() => {
      const { API_BASE_URL } = require("../../src/components/mapa/native/api");
      expect(API_BASE_URL).toBe("http://192.168.1.83:3000");
    });
  });

  it("usa la URL pública en producción", () => {
    Object.defineProperty(globalThis, "__DEV__", { configurable: true, value: false });
    jest.isolateModules(() => {
      const { API_BASE_URL } = require("../../src/components/mapa/native/api");
      expect(API_BASE_URL).toBe("https://rutasegura-0etp.onrender.com");
    });
  });
});
