import { expect } from "@playwright/test";
import { Then } from "../../fixtures";
import type { ToastType } from "../../pages/components/ToastComponent";

Then(
  /^I see an? (success|error|info) toast "(.*)"$/,
  async ({ toast }, type: string, message: string) => {
    await expect(toast.withMessage(message, type as ToastType)).toBeVisible();
  },
);

Then(
  "the toast {string} disappears within {int} seconds",
  async ({ toast }, message: string, seconds: number) => {
    await expect(toast.withMessage(message)).toBeHidden({ timeout: seconds * 1000 });
  },
);
