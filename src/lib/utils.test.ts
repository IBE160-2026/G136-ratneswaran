import { expect, it } from "vitest";
import { cn } from "./utils";

it("keeps a type role beside a text colour", () => {
  expect(cn("text-subhead", "text-muted-foreground")).toBe("text-subhead text-muted-foreground");
  expect(cn("text-large-title", "text-status-overdue")).toBe(
    "text-large-title text-status-overdue",
  );
});
