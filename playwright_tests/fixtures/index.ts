import { test as base, createBdd } from "playwright-bdd";
import { PlayPage } from "../pages/PlayPage";
import { InventoryPage } from "../pages/InventoryPage";
import { ToastComponent } from "../pages/components/ToastComponent";
import { BuildsApiClient } from "../api/BuildsApiClient";
import type { ApiResponse } from "../api/BaseApiClient";


export interface ScenarioContext {
  lastResponse?: ApiResponse<any>;
  buildName?: string;
}

type Fixtures = {
  playPage: PlayPage;
  inventoryPage: InventoryPage;
  toast: ToastComponent;
  buildsApi: BuildsApiClient;
  ctx: ScenarioContext;
};

export const test = base.extend<Fixtures>({
  playPage: async ({ page }, use) => {
    await use(new PlayPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  toast: async ({ page }, use) => {
    await use(new ToastComponent(page));
  },
  buildsApi: async ({ request }, use) => {
    await use(new BuildsApiClient(request));
  },
  ctx: async ({}, use) => {
    await use({});
  },
});

export const { Given, When, Then } = createBdd(test);
