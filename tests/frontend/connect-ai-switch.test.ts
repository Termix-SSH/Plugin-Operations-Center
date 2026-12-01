import { describe, expect, it } from "vitest";

function fakeApp(enabled: { value: boolean }) {
  const live = new Set<string>();
  let onSettings: ((change: { scope: string }) => void) | null = null;
  const register = (kind: string) => (idOrItem: string | { id: string }) => {
    const key = `${kind}:${typeof idOrItem === "string" ? idOrItem : idOrItem.id}`;
    live.add(key);
    return () => live.delete(key);
  };
  const known: Record<string, unknown> = {
    api: {
      get: async (url: string) => ({
        data: url === "/connect-ai" ? { enabled: enabled.value } : {},
      }),
    },
    hasPermission: async () => true,
    registerTab: register("tab"),
    registerRailItem: register("rail"),
    registerPaletteEntry: register("palette"),
    onSettingsChanged: (listener: typeof onSettings) => {
      onSettings = listener;
      return () => {};
    },
  };
  const app = new Proxy(known, {
    get: (target, name: string) =>
      name in target ? target[name] : () => () => {},
  });
  return {
    app,
    live,
    changeSettings: () => onSettings?.({ scope: "admin" }),
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("connect ai switch", () => {
  it("shows Connect AI only while an admin has it on", async () => {
    const enabled = { value: false };
    const { app, live, changeSettings } = fakeApp(enabled);
    const { activate } = await import("../../src/frontend/index");
    activate(app as never);
    await settle();
    expect(live.has("tab:operations")).toBe(true);
    expect([...live].filter((key) => key.includes("connect-ai"))).toEqual([]);

    enabled.value = true;
    changeSettings();
    await settle();
    expect(live).toContain("tab:connect-ai");
    expect(live).toContain("rail:connect-ai");
    expect(live).toContain("palette:connect-ai");

    enabled.value = false;
    changeSettings();
    await settle();
    expect([...live].filter((key) => key.includes("connect-ai"))).toEqual([]);
  });
});
