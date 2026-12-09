import { expect } from "@playwright/test";
import type { DataTable } from "playwright-bdd";
import { Given, When, Then } from "../../fixtures";
import type { BuildName, StatName, TaskName } from "../../pages/PlayPage";


//Given

Given("I am on the play page", async ({ playPage }) => {
  await playPage.open();
});

Given(
  "I have created a character named {string} with the {string} build",
  async ({ playPage }, name: string, build: string) => {
    await playPage.open();
    await playPage.createCharacter(name, build as BuildName);
    await expect(playPage.adventureContainer).toBeVisible();
  },
);

//When

When("I select the {string} build", async ({ playPage }, build: string) => {
  await playPage.selectBuild(build as BuildName);
});

When("I enter {string} as character name", async ({ playPage }, name: string) => {
  await playPage.enterName(name);
});

When("I start the adventure", async ({ playPage }) => {
  await playPage.start();
});

When(
  "I create a character named {string} with the {string} build",
  async ({ playPage }, name: string, build: string) => {
    await playPage.createCharacter(name, build as BuildName);
  },
);

When(/^I complete the (click|upload|typer|slider) task$/, async ({ playPage }, task: string) => {
  await playPage.completeTask(task as TaskName);
});

When("I type {string} in the typer task", async ({ playPage }, text: string) => {
  await playPage.typeText(text);
});

//Then

Then("the character has the following stats:", async ({ playPage }, table: DataTable) => {
  for (const [stat, value] of Object.entries(table.rowsHash())) {
    await expect(playPage.statValue(stat as StatName), `${stat} value`).toHaveText(value);
  }
});

Then("the character is level {int}", async ({ playPage }, level: number) => {
  await expect(playPage.statValue("Level")).toHaveText(String(level));
});

Then("I see the validation message {string}", async ({ playPage }, message: string) => {
  await expect(playPage.validationMessage(message)).toBeVisible();
});

Then("the adventure has not started", async ({ playPage }) => {
  await expect(playPage.adventureContainer).toBeHidden();
  await expect(playPage.characterForm).toBeVisible();
});

Then("the adventure has started", async ({ playPage }) => {
  await expect(playPage.adventureContainer).toBeVisible();
});

Then("the character card shows the name {string}", async ({ playPage }, name: string) => {
  await expect(playPage.characterName).toHaveText(name);
});

Then(
  /^the (click|upload|typer|slider) task shows the confirmation "(.*)"$/,
  async ({ playPage }, task: string, confirmation: string) => {
    await expect(playPage.taskConfirmation(task as TaskName)).toHaveText(confirmation);
  },
);

Then(/^the (click|upload|typer|slider) task is disabled$/, async ({ playPage }, task: string) => {
  const input = playPage.taskInput(task as TaskName);
  if (task === "slider") {
    // Radix slider thumbs are spans: they expose the disabled state as data-disabled.
    await expect(input).toHaveAttribute("data-disabled", "");
  } else {
    await expect(input).toBeDisabled();
  }
});

Then("I see the max level message", async ({ playPage }) => {
  await expect(playPage.maxLevelMessage).toBeVisible();
  await expect(playPage.playAgainButton).toBeVisible();
});
