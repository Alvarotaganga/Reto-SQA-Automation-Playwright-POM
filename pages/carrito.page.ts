import { Page, expect, TestInfo } from "@playwright/test";
import { AgregarProductos } from "./producto.page";

export class Carrito {
  static async validarDosItems() {
    const productos = AgregarProductos.obtenerProductos();
    const cantidadItems = productos ? productos.length : 0;
    if (cantidadItems === 2) {
      console.log("hay exactamente 2 productos");
      return true;
    }
    console.warn("error hay mas de dos productos");
    return false;
  }

  static async verificarNombreYPrecio(nombre: string, precio: number) {
    const productos = AgregarProductos.obtenerProductos();
    const productoEncontrado = productos.find(
      (index) => index.nombre === nombre
    );
    if (productoEncontrado) {
      const precioNumerico = Number(
        productoEncontrado.precio.replace(/[^\d]/g, "").trim()
      );
      if (precioNumerico === precio) {
        console.log(
          `Producto ${nombre} encontrado con precio correcto: ${precioNumerico}`
        );
        return true;
      } else {
        console.warn(
          `El precio de ${nombre} es ${precioNumerico}, se esperaba ${precio}`
        );
        return false;
      }
    }
    console.warn(
      `No se encontró el producto "${nombre}" con cantidad ${precio}`
    );
    return false;
  }

  static async validarAgregarAlCarrito(page: Page, nombreProducto: string) {
    const response = await page.goto(
      "https://www.floristeriamundoflor.com/carrito/"
    );

    if (!response) {
      throw new Error(
        "No se recibió respuesta del servidor al cargar /carrito/"
      );
    }

    console.log("Status HTTP:", response.status());
    expect(response.status()).toBe(200);

    const ultimoProducto = AgregarProductos.productosAgregados.find(
      (p) => p.nombre === nombreProducto
    );

    if (!ultimoProducto) {
      throw new Error(
        `No se encontró el producto "${nombreProducto}" en productosAgregados.`
      );
    }

    const productoId = ultimoProducto.id;

    // Validar que el producto esté en el carrito usando el ID
    const html = await page.content();
    if (html.includes(productoId ?? "")) {
      console.log(
        `El producto con ID ${productoId} está presente en el carrito.`
      );
    } else {
      console.warn(`No se encontró el ID ${productoId} en el carrito.`);
    }

    if (html.includes(nombreProducto)) {
      console.log(
        `El producto "${nombreProducto}" está presente en el carrito.`
      );
    }
  }

  static async sumaSubTotales(): Promise<number> {
    const productos = AgregarProductos.obtenerProductos();

    if (!productos || productos.length === 0) {
      console.warn("No hay productos agregados para calcular el subtotal.");
      return 0;
    }

    // Convertir y sumar los precios
    const total = productos.reduce((acumulado, producto) => {
      // Quita símbolos, puntos y espacios, dejando solo números
      const precioNumerico = Number(
        producto.precio.replace(/[^\d]/g, "").trim()
      );

      // Si el campo cantidad existe, multiplicamos
      const cantidad = Number(producto.cantidad) || 1;
      return acumulado + precioNumerico * cantidad;
    }, 0);

    console.log(`Total de los subtotales: ${total}`);
    return total;
  }

  static async obtenerCantidadMiniCart(
    page: Page,
    testInfo: TestInfo,
    esperado?: number
  ): Promise<number> {
    const miniCart = page.locator("span.mini-cart-items:not(.cart-mobile)");

    // Esperar que el mini-cart esté visible
    await miniCart.waitFor({ state: "visible", timeout: 5000 });

    // Obtener texto y parsear
    const cantidadTexto = await miniCart.innerText();
    const cantidad = Number(cantidadTexto.trim());
    console.log(`Cantidad actual en mini-cart: ${cantidad}`);

    // Resaltar mini-cart antes de capturar
    await miniCart.evaluate((el) => (el.style.outline = "3px solid red"));

    // Captura de página completa con mini-cart resaltado
    const screenshotBuffer = await page.screenshot({ fullPage: true });

    // Adjuntar la captura directamente al reporte (sin guardar en disco)
    await testInfo.attach("mini-cart full page highlighted", {
      body: screenshotBuffer,
      contentType: "image/png",
    });

    // Quitar el resaltado después de la captura (opcional)
    await miniCart.evaluate((el) => (el.style.outline = ""));

    return cantidad;
  }

  static async eliminarProducto(page: Page) {
    const btnEliminar = page.getByRole("link", { name: "Remove this item" });

    await expect(btnEliminar).toBeVisible({ timeout: 5000 });
    await btnEliminar.click();

    const miniCart = page.locator("span.mini-cart-items:not(.cart-mobile)");
    await expect(miniCart).toHaveText("0", { timeout: 5000 });

    const cantidadTexto = await miniCart.innerText();
    const cantidad = Number(cantidadTexto.trim());

    console.log("Producto eliminado, mini-cart ahora es", cantidad);
    return cantidad;
  }
}
