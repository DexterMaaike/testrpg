import type { Locator, Page } from "@playwright/test";

export type ToastType = "success" | "error" | "info";

/** Auto-dismissing toast notifications (bottom right of every page). */
export class ToastComponent {
  readonly container: Locator;
  readonly all: Locator;

  constructor(page: Page) {
    this.container = page.getByTestId("toast-container");
    this.all = this.container.getByTestId("toast");
  }

  /** A toast with the given text, optionally filtered on its type. */
  withMessage(message: string, type?: ToastType): Locator {
    const toasts = type ? this.ofType(type) : this.all;
    return toasts.filter({ hasText: message });
  }

  ofType(type: ToastType): Locator {
    return this.container.locator(`[data-testid="toast"][data-toast-type="${type}"]`);
  }
}
