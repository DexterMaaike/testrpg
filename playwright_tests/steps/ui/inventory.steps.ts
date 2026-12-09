import { expect } from "@playwright/test";
import type { DataTable } from "playwright-bdd";
import { Given, When, Then } from "../../fixtures";
import type { BuildName } from "../../pages/PlayPage";
import type { ItemType, SlotId } from "../../pages/InventoryPage";

// Given

Given("I am on the inventory page", async ({ inventoryPage }) => {
  await inventoryPage.open();
});

Given(
  "I have dragged {string} onto the {string} slot",
  async ({ inventoryPage }, item: string, slot: string) => {
    await inventoryPage.equip(item, slot as SlotId);
    await expect(inventoryPage.equippedItemIn(slot as SlotId)).toBeVisible();
  },
);

// When

When("I select the {string} build in the inventory", async ({ inventoryPage }, build: string) => {
  await inventoryPage.selectBuild(build as BuildName);
});

When(
  "I drag {string} onto the {string} slot",
  async ({ inventoryPage }, item: string, slot: string) => {
    await inventoryPage.equip(item, slot as SlotId);
  },
);

When(
  /^I drag the (\d+)(?:st|nd|rd|th) "(.*)" in the bag onto the "(.*)" slot$/,
  async ({ inventoryPage }, occurrence: string, item: string, slot: string) => {
    await inventoryPage.equip(item, slot as SlotId, Number(occurrence));
  },
);

// Then

Then("the bag contains {int} items", async ({ inventoryPage }, count: number) => {
  await expect(inventoryPage.bagItems).toHaveCount(count);
});

Then(
  "the bag contains {int} items of type {string}",
  async ({ inventoryPage }, count: number, type: string) => {
    await expect(inventoryPage.bagItemsOfType(type as ItemType)).toHaveCount(count);
  },
);

// "The item" means exactly one: a duplicate makes this step fail.
Then("the bag contains the item {string}", async ({ inventoryPage }, item: string) => {
  await expect(inventoryPage.bagItemsNamed(item), `number of "${item}" items in the bag`).toHaveCount(1);
});

Then(
  "the bag contains {int} item(s) named {string}",
  async ({ inventoryPage }, count: number, item: string) => {
    await expect(inventoryPage.bagItemsNamed(item)).toHaveCount(count);
  },
);

// Every listed item must be in the bag exactly once.
// Uses expect.soft so one run reports every duplicate or missing item, not just the first.
Then("the bag contains each of these items once:", async ({ inventoryPage }, table: DataTable) => {
  for (const [item] of table.raw()) {
    await expect.soft(inventoryPage.bagItemsNamed(item), `number of "${item}" items in the bag`).toHaveCount(1);
  }
});

Then("the bag no longer contains the item {string}", async ({ inventoryPage }, item: string) => {
  await expect(inventoryPage.bagItemsNamed(item)).toHaveCount(0);
});

Then(
  "the {string} slot contains {string}",
  async ({ inventoryPage }, slot: string, item: string) => {
    await expect(inventoryPage.equippedItemIn(slot as SlotId)).toHaveAttribute("data-item-name", item);
  },
);

Then("the {string} slot is empty", async ({ inventoryPage }, slot: string) => {
  await expect(inventoryPage.equippedItemIn(slot as SlotId)).toHaveCount(0);
});

Then("the bag shows the message {string}", async ({ inventoryPage }, message: string) => {
  await expect(inventoryPage.bag).toContainText(message);
  await expect(inventoryPage.bagItems).toHaveCount(0);
});
