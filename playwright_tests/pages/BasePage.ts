import type { Page } from "@playwright/test";
import { HeaderComponent } from "./components/HeaderComponent";
import { ToastComponent } from "./components/ToastComponent";


export abstract class BasePage {
  /** Route of the page, relative to baseURL (e.g. "/play"). */
  protected abstract readonly path: string;

  readonly header: HeaderComponent;
  readonly toast: ToastComponent;

  constructor(protected readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.toast = new ToastComponent(page);
  }

  async open(): Promise<void> {
    await this.page.goto(this.path);
  }
}
