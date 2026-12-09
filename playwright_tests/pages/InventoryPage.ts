import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import type { BuildName } from "./PlayPage";

export type SlotId = "weapon-1" | "weapon-2" | "armor-1" | "armor-2";
export type ItemType = "weapon" | "armor";

export class InventoryPage extends BasePage {
  protected readonly path = "/inventory";

  readonly root: Locator;
  readonly buildSelect: Locator;
  readonly bag: Locator;
  readonly bagItems: Locator;
  readonly equippedItems: Locator;
  readonly allItemsEquippedMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.root = page.getByTestId("inventory-page");
    this.buildSelect = page.getByTestId("inventory-build-select");
    this.bag = page.getByTestId("inventory-bag");
    this.bagItems = this.bag.getByTestId("inventory-item");
    this.equippedItems = page.getByTestId("equipped-item");
    this.allItemsEquippedMessage = this.bag.getByText("All items equipped");
  }

  // ---------- Locator helpers ----------

  bagItemsNamed(itemName: string): Locator {
    return this.bag.locator(`[data-testid="inventory-item"][data-item-name="${itemName}"]`);
  }

  bagItem(itemName: string, occurrence?: number): Locator {
    const items = this.bagItemsNamed(itemName);
    return occurrence ? items.nth(occurrence - 1) : items;
  }

  bagItemsOfType(type: ItemType): Locator {
    return this.bag.locator(`[data-testid="inventory-item"][data-item-type="${type}"]`);
  }

  slot(slotId: SlotId): Locator {
    return this.page.getByTestId(`inventory-slot-${slotId}`);
  }

  equippedItemIn(slotId: SlotId): Locator {
    return this.slot(slotId).getByTestId("equipped-item");
  }

  // ---------- Actions ----------

  async selectBuild(build: BuildName): Promise<void> {
    await this.buildSelect.selectOption(build);
  }

  async equip(itemName: string, slotId: SlotId, occurrence?: number): Promise<void> {
    await this.bagItem(itemName, occurrence).dragTo(this.slot(slotId));
  }
}
