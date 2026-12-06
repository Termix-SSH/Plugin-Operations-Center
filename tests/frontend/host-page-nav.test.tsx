import { describe, expect, it, vi } from "vitest";
import { openHostPage } from "../../src/frontend/host-surfaces";

describe("openHostPage", () => {
  it("sends each requested section to the host page frame", () => {
    const shell = { openTab: vi.fn(), openSingletonTab: vi.fn() };
    const host = { id: 3, name: "web" } as never;
    openHostPage(shell, host, "files");
    openHostPage(shell, host, "files");
    expect(shell.openTab).toHaveBeenCalledWith(host, "host", {
      data: { section: "files", requestId: expect.any(String) },
    });
    expect(shell.openTab.mock.calls[0][2].data.requestId).not.toBe(
      shell.openTab.mock.calls[1][2].data.requestId,
    );
  });
});
