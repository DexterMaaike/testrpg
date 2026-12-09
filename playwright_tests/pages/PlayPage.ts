import { fileURLToPath } from "node:url";
import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export type BuildName = "thief" | "knight" | "mage" | "brigadier";
export type StatName = "Strength" | "Agility" | "Wisdom" | "Magic" | "Level";
export type TaskName = "click" | "upload" | "typer" | "slider";

// The project is an ES module ("type": "module"), so __dirname is not available.
const UPLOAD_FILE = fileURLToPath(new URL("../test-data/upload.txt", import.meta.url));


export class PlayPage extends BasePage {
  protected readonly path = "/play";

  // Character card
  readonly characterCard: Locator;
  readonly characterName: Locator;
  readonly characterDescription: Locator;

  // Character form
  readonly characterForm: Locator;
  readonly nameInput: Locator;
  readonly buildSelect: Locator;
  readonly startButton: Locator;

  // Adventure tasks
  readonly adventureContainer: Locator;
  readonly clickerButton: Locator;
  readonly uploaderInput: Locator;
  readonly typerInput: Locator;
  readonly slider: Locator;
  readonly sliderThumb: Locator;
  readonly maxLevelMessage: Locator;
  readonly playAgainButton: Locator;

  constructor(page: Page) {
    super(page);
    this.characterCard = page.getByTestId("character-card");
    this.characterName = page.getByTestId("character-name");
    this.characterDescription = page.getByTestId("character-description");

    this.characterForm = page.getByTestId("character-form-card");
    this.nameInput = page.getByTestId("character-name-input");
    this.buildSelect = page.getByTestId("character-build-select");
    this.startButton = page.getByTestId("character-start-button");

    this.adventureContainer = page.getByTestId("adventure-container");
    this.clickerButton = page.getByTestId("clicker-button");
    this.uploaderInput = page.getByTestId("uploader-input");
    this.typerInput = page.getByTestId("typer-input");
    this.slider = page.getByTestId("slider-input");
    this.sliderThumb = this.slider.getByRole("slider");
    this.maxLevelMessage = page.getByTestId("max-level-message");
    this.playAgainButton = page.getByTestId("play-again-button");
  }

  // ---------- Locator helpers ----------

  /** The number shown next to a stat bar (Strength, Agility, ..., Level). */
  statValue(stat: StatName): Locator {
    return this.page.locator(`[data-character-stats="${stat}"] span`).last();
  }

  /** The confirmation label that appears after completing a task. */
  taskConfirmation(task: TaskName): Locator {
    const dataTask = { click: "clicker", upload: "uploader", typer: "typer", slider: "slider" }[task];
    return this.page.locator(`[data-task="${dataTask}"]`);
  }

  /** The input element that belongs to a task (used to check the disabled state). */
  taskInput(task: TaskName): Locator {
    return {
      click: this.clickerButton,
      upload: this.uploaderInput,
      typer: this.typerInput,
      slider: this.sliderThumb,
    }[task];
  }

  validationMessage(message: string): Locator {
    return this.characterForm.getByText(message, { exact: true });
  }

  // ---------- Actions ----------

  async enterName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  async selectBuild(build: BuildName): Promise<void> {
    // Radix select: open the trigger, then pick the option from the popup list.
    await this.buildSelect.click();
    await this.page.getByRole("option", { name: build, exact: false }).click();
  }

  async start(): Promise<void> {
    await this.startButton.click();
  }

  async createCharacter(name: string, build: BuildName): Promise<void> {
    await this.enterName(name);
    await this.selectBuild(build);
    await this.start();
  }

  async completeClickTask(): Promise<void> {
    for (let i = 0; i < 5; i++) {
      await this.clickerButton.click();
    }
  }

  async completeUploadTask(filePath = UPLOAD_FILE): Promise<void> {
    await this.uploaderInput.setInputFiles(filePath);
  }

  async typeText(text: string): Promise<void> {
    await this.typerInput.fill(text);
  }

  async completeTyperTask(): Promise<void> {
    await this.typeText("Lorem Ipsum");
  }

  async completeSliderTask(): Promise<void> {
    // Keyboard is more reliable than mouse dragging: "End" jumps to the max value.
    await this.sliderThumb.focus();
    await this.sliderThumb.press("End");
  }

  async completeTask(task: TaskName): Promise<void> {
    switch (task) {
      case "click":
        return this.completeClickTask();
      case "upload":
        return this.completeUploadTask();
      case "typer":
        return this.completeTyperTask();
      case "slider":
        return this.completeSliderTask();
    }
  }
}
