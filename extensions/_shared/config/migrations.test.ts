import { describe, expect, it } from "vitest";
import { renameProxyUrlToBaseUrlMigration } from "./migrations";

const ctx = {
  filePath: "/tmp/synthetic.json",
  appliedMigrations: [],
  fromVersion: "0.32.4",
  toVersion: "0.33.0",
};

describe("renameProxyUrlToBaseUrlMigration", () => {
  it("keeps proxyUrl as baseUrl and removes proxyUrl", () => {
    expect(
      renameProxyUrlToBaseUrlMigration.run?.(
        { proxyUrl: "https://proxy.example" },
        ctx.filePath,
        ctx,
      ),
    ).toEqual({ baseUrl: "https://proxy.example" });
  });

  it("never overwrites an existing baseUrl", () => {
    expect(
      renameProxyUrlToBaseUrlMigration.run?.(
        {
          proxyUrl: "https://proxy.example",
          baseUrl: "https://base.example",
        },
        ctx.filePath,
        ctx,
      ),
    ).toEqual({ baseUrl: "https://base.example" });
  });

  it("does not run without proxyUrl", () => {
    expect(renameProxyUrlToBaseUrlMigration.shouldRun?.({}, ctx)).toBe(false);
    expect(
      renameProxyUrlToBaseUrlMigration.shouldRun?.({ baseUrl: "x" }, ctx),
    ).toBe(false);
    expect(
      renameProxyUrlToBaseUrlMigration.shouldRun?.({ proxyUrl: "" }, ctx),
    ).toBe(true);
  });
});
