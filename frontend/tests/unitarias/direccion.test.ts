import { buscarDirecciones, RADIO_BUSQUEDA_DIRECCION_METROS } from "../../src/components/mapa/direccion";

describe("buscarDirecciones", () => {
  const referencia = { latitud: -33.024, longitud: -71.551 };
  afterEach(() => {
    jest.resetAllMocks();
  });

  it("normaliza la consulta y devuelve las sugerencias del servicio", async () => {
    const data = [{ latitud: -33.02, longitud: -71.55, etiqueta: "Plaza" }];
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ data }) }) as jest.Mock;

    await expect(buscarDirecciones("https://api.test", "  Plaza   Victoria ", referencia)).resolves.toEqual(data);

    const [url] = (global.fetch as jest.Mock).mock.calls[0];
    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe("https://api.test/api/geografia/buscar-direccion");
    expect(parsed.searchParams.get("q")).toBe("Plaza   Victoria");
    expect(parsed.searchParams.get("lat")).toBe(String(referencia.latitud));
    expect(parsed.searchParams.get("lon")).toBe(String(referencia.longitud));
    expect(parsed.searchParams.get("radio")).toBe(String(RADIO_BUSQUEDA_DIRECCION_METROS));
  });

  it("devuelve una lista vacía si el servidor no incluye data", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) }) as jest.Mock;
    await expect(buscarDirecciones("/", "", referencia)).resolves.toEqual([]);
  });

  it("usa un mensaje del servidor cuando la respuesta HTTP falla", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "Consulta inválida" }) }) as jest.Mock;
    await expect(buscarDirecciones("/", "x", referencia)).rejects.toThrow("Consulta inválida");
  });

  it("usa el mensaje predeterminado si falla sin error en el cuerpo", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) }) as jest.Mock;
    await expect(buscarDirecciones("/", "x", referencia)).rejects.toThrow("No fue posible buscar la dirección.");
  });

  it("propaga errores de red y errores al decodificar JSON", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("sin conexión")) as jest.Mock;
    await expect(buscarDirecciones("/", "x", referencia)).rejects.toThrow("sin conexión");
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => { throw new Error("JSON inválido"); } }) as jest.Mock;
    await expect(buscarDirecciones("/", "x", referencia)).rejects.toThrow("JSON inválido");
  });
});
