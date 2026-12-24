import { test, expect } from "@playwright/test";

test.describe(`API Mocking`, async () => {
  test(`Example 1 - Modify the response`, async ({ page }) => {
    await test.step("Intercept the API URL pattern before navigating", async () => {
      //https://demo.playwright.dev/api-mocking/api/v1/fruits
      await page.route("*/**/api/v1/fruits", async (route) => {
        const json = [{ name: "Tester", id: 21 }];

        //Fullfill the request with your mock data
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(json),
        });
      });
    });
    await test.step("Navigate to the page", async () => {
      //https://demo.playwright.dev/api-mocking
      await page.goto("https://demo.playwright.dev/api-mocking");
      await page.waitForTimeout(3000);
      await expect(page.getByText("Tester")).toBeVisible();
    });
  });
  test(`Example 2 - Modify the live API response`, async ({ page }) => {
    await test.step("Intercept the API URL pattern before navigating", async () => {
      //https://demo.playwright.dev/api-mocking/api/v1/fruits
      await page.route("*/**/api/v1/fruits", async (route) => {
        //Fetch the actual response
        const response = await route.fetch();
        let json = await response.json();
        console.log(json);

        //Append the real data
        json.push({ name: "one1", id: 21 });
        console.log(json);
        //Fullfill the request with the modified data
        await route.fulfill({
          response,
          json,
        });
      });
    });
    await test.step("Navigate to the page", async () => {
      //https://demo.playwright.dev/api-mocking
      await page.goto("https://demo.playwright.dev/api-mocking");
      await page.waitForTimeout(3000);
      await expect(page.getByText("One1")).toBeVisible();
    });
  });
  test(`Example 3 - Network interception`, async ({ page }) => {
    await test.step("Block all the images before navigating", async () => {
      //https://www.demoblaze.com/
      //Example URL: https://www.demoblaze.com/test.png
      await page.route("**/*.{png,jpg,jpeg,gif,svg,webp}", async (route) => {
        console.log(route.request().url());
        await route.abort();
      });
    });
    await test.step("Navigate to the page", async () => {
      //https://demo.playwright.dev/api-mocking
      await page.goto("https://www.demoblaze.com/");
      await page.waitForTimeout(3000);
    });
  });
});
