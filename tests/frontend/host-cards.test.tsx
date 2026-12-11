import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { HostCardsView } from "../../src/frontend/HostCardsView";

vi.mock("@termix-ssh/plugin-sdk/frontend", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHosts: () => ({
    hosts: [
      { id: 1, name: "Host one", ip: "192.0.2.1", tags: [] },
      { id: 2, name: "Host two", ip: "192.0.2.2", tags: [] },
    ],
  }),
  useHostStatus: () => undefined,
  usePluginPanelView: () => ({ columns: "auto" }),
  useTranslation: () => ({ t: (key: string) => key }),
}));

it("leaves a gap between clickable host cards", () => {
  render(
    <HostCardsView
      catalog={null}
      isVisible={false}
      shell={{ openTab: vi.fn() } as never}
    />,
  );

  const first = screen.getByRole("button", { name: /Host one/ });
  const second = screen.getByRole("button", { name: /Host two/ });
  const grid = first.parentElement?.parentElement;
  expect(second.parentElement?.parentElement).toBe(grid);
  expect(grid?.classList.contains("gap-2")).toBe(true);
});
