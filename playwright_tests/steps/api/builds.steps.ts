import { expect } from "@playwright/test";
import type { DataTable } from "playwright-bdd";
import { Given, When, Then } from "../../fixtures";
import type { BuildsResponse, CreateBuildResponse, ErrorResponse, Stats } from "../../api/types";

function toStats(table: DataTable): Stats {
  const raw = table.rowsHash();
  return {
    strength: Number(raw.strength),
    agility: Number(raw.agility),
    wisdom: Number(raw.wisdom),
    magic: Number(raw.magic),
  };
}

//Given

Given("a unique build name", async ({ ctx }) => {
  ctx.buildName = `build-${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
});

//When

When("I request all builds", async ({ buildsApi, ctx }) => {
  ctx.lastResponse = await buildsApi.getAllBuilds();
});

When("I request the build {string}", async ({ buildsApi, ctx }, name: string) => {
  ctx.lastResponse = await buildsApi.getBuild(name);
});

When("I create a build with the following stats:", async ({ buildsApi, ctx }, table: DataTable) => {
  if (!ctx.buildName) throw new Error('Use "Given a unique build name" first');
  ctx.lastResponse = await buildsApi.createBuild({ name: ctx.buildName, ...toStats(table) });
});

When(
  "I create a build named {string} with the following stats:",
  async ({ buildsApi, ctx }, name: string, table: DataTable) => {
    ctx.lastResponse = await buildsApi.createBuild({ name, ...toStats(table) });
  },
);

When("I send a create build request without a build object", async ({ buildsApi, ctx }) => {
  ctx.lastResponse = await buildsApi.createBuildRaw({});
});

//Then

Then("the response status is {int}", async ({ ctx }, status: number) => {
  expect(ctx.lastResponse?.status, JSON.stringify(ctx.lastResponse?.body)).toBe(status);
});

Then("the response contains the builds {string}", async ({ ctx }, names: string) => {
  const body = ctx.lastResponse?.body as BuildsResponse;
  for (const name of names.split(",").map((n) => n.trim())) {
    expect(body, `build "${name}"`).toHaveProperty(name);
  }
});

Then(
  "the build {string} has the following stats:",
  async ({ ctx }, name: string, table: DataTable) => {
    const body = ctx.lastResponse?.body as BuildsResponse;
    expect(body[name]).toMatchObject({ ...toStats(table) });
  },
);

Then("the error message is {string}", async ({ ctx }, message: string) => {
  expect((ctx.lastResponse?.body as ErrorResponse).error).toBe(message);
});

Then("the created build has the following stats:", async ({ ctx }, table: DataTable) => {
  const { build } = ctx.lastResponse?.body as CreateBuildResponse;
  expect(build).toEqual({ name: ctx.buildName, ...toStats(table) });
});

Then("the created build can be retrieved", async ({ buildsApi, ctx }) => {
  const response = await buildsApi.getBuild(ctx.buildName!);
  expect(response.status).toBe(200);
  expect(response.body).toHaveProperty(ctx.buildName!);
});
