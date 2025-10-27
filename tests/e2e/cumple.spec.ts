import { AgregarProductos } from "../../pages/producto.page";
import { CategoriaPage } from "../../pages/categoria.page";
import { HomePage } from "../../pages/home.page";
import { test, expect } from "@playwright/test";
import { Carrito } from "../../pages/carrito.page";

test("Seleccionar un producto de “Cumpleaños”, agregarlo y luego eliminarlo del carrito", async ({
  page,
}, testInfo) => {
  await HomePage.irA(page);
  await CategoriaPage.irACategoria(page, "Cumpleaños");
  await AgregarProductos.hacerHover(page, "IMG_1459-427x546.jpg");
  await CategoriaPage.hacerScroll(page);
  await Carrito.obtenerCantidadMiniCart(page, testInfo);
  await AgregarProductos.agregarProducto(page, "MDF 0001");
  await Carrito.obtenerCantidadMiniCart(page, testInfo);

  const cantidadFinal = await Carrito.eliminarProducto(page);
  await Carrito.obtenerCantidadMiniCart(page, testInfo);
  expect(cantidadFinal).toBe(0);
});
