import { Page } from "@playwright/test";

export class HomePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }
  static async irA(page: Page) {
    await page.goto("https://www.floristeriamundoflor.com/");
  }
}
