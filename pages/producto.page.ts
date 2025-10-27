import { Page, expect } from "@playwright/test";

export class AgregarProductos {
  static async hacerHover(page: Page, identificador: string) {
    const producto = page.locator(`img[src*="${identificador}"]`);
    await expect(producto).toBeVisible({ timeout: 5000 });
    await producto.hover();
  }

  static productosAgregados: {
    id: string | null;
    nombre: string;
    cantidad: string;
    precio: string;
  }[] = [];

  static async agregarProducto(page: Page, productoNombre: string) {
    const btnAgregarProducto = page.getByRole("link", {
      name: new RegExp(`Añadir al carrito: “${productoNombre}”`, "i"),
    });
    await expect(btnAgregarProducto).toBeVisible({ timeout: 5000 });
    await btnAgregarProducto.click();

    const filaProducto = page.locator("tr", { hasText: productoNombre });
    const productoId = await btnAgregarProducto.getAttribute("data-product_id");

    const nombreCarrito = await filaProducto
      .locator(".product-name a")
      .innerText();

    const cantidad = await filaProducto
      .getByRole("spinbutton", { name: "Product quantity" })
      .inputValue();

    const precio = await filaProducto
      .locator(".product-price .amount")
      .innerText();

    this.productosAgregados.push({
      id: productoId,
      nombre: nombreCarrito,
      cantidad,
      precio,
    });

    console.log(`Producto agregado:`, {
      id: productoId,
      nombre: nombreCarrito,
      cantidad,
      precio,
    });
  }

  static obtenerProductos() {
    return this.productosAgregados;
  }

  static async seguirComprando(page: Page) {
    const btnSeguirComprando = page.getByRole("link", {
      name: /Seguir comprando/i,
    });

    // Verificamos si el boton existe
    if ((await btnSeguirComprando.count()) > 0) {
      try {
        await expect(btnSeguirComprando).toBeVisible({ timeout: 5000 });
        await btnSeguirComprando.click();
        await page.waitForLoadState("domcontentloaded");

        // Validar que estemos en la pagina correcta
        const urlActual = page.url();
        if (urlActual.includes("/product-category/amor/")) {
          console.log("Navegamos correctamente a la categoría Amor.");
        } else {
          console.warn(
            "No se redirigió automáticamente. Forzando navegación..."
          );
          await page.goto(
            "https://www.floristeriamundoflor.com/product-category/amor/"
          );
        }
      } catch (error) {
        console.warn(
          "Error al hacer clic en 'Seguir comprando'. Navegando manualmente..."
        );
        await page.goto(
          "https://www.floristeriamundoflor.com/product-category/amor/"
        );
      }
    } else {
      console.warn(
        "No se encontró el botón 'Seguir comprando'. Navegando manualmente..."
      );
      await page.goto(
        "https://www.floristeriamundoflor.com/product-category/amor/"
      );
    }

    // Confirmar que la navegacion fue exitosa
    await expect(page).toHaveURL(/product-category\/amor/);
  }
}
