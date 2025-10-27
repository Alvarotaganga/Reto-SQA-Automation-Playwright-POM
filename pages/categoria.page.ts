import { Page, Locator, expect } from "@playwright/test";

export class CategoriaPage {
  static categoria(page: Page, nombreCategoria: string): Locator {
    return page
      .locator("#primary-menu")
      .getByRole("link", { name: nombreCategoria });
  }

  static async irACategoria(page: Page, nombreCategoria: string) {
    await this.categoria(page, nombreCategoria).click();
    await this.esperarTexto(page, nombreCategoria);
  }

  static async esperarTexto(page: Page, nombreCategoria: string) {
    const tituloCategoria = page.getByRole("heading", {
      name: nombreCategoria.toUpperCase(),
      level: 1,
    });
    await expect(tituloCategoria).toBeVisible({ timeout: 4000 });
  }
  static async hacerScroll(page: Page) {
    await page.evaluate(() => {
      window.scrollBy({ top: 200, behavior: "smooth" });
    });
  }
}
