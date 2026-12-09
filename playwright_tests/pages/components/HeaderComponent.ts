import type { Locator, Page } from "@playwright/test";

/** The sticky header that is shown on every page. */
export class HeaderComponent {
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly inventoryLink: Locator;
  readonly apiLink: Locator;
  readonly loginButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId("site-header");
    this.homeLink = this.root.getByTestId("home-link");
    this.inventoryLink = this.root.getByTestId("inventory-link");
    this.apiLink = this.root.getByTestId("api-link");
    this.loginButton = this.root.getByTestId("login-button");
    this.logoutButton = this.root.getByTestId("logout-button");
  }
}
