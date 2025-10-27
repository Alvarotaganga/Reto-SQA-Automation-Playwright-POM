import { CategoriaPage } from "../../pages/categoria.page";
import { AgregarProductos } from "../../pages/producto.page";
import { HomePage } from "../../pages/home.page";
import { test } from "../fixtures/test-data";
import { expect } from "@playwright/test";
import { Carrito } from "../../pages/carrito.page";

test.setTimeout(60000);

test("Seleccionar dos productos de la categoría “Amor” y agregarlos al carrito", async ({
  page,
}) => {
  await HomePage.irA(page);
  await CategoriaPage.irACategoria(page, "Amor");
  await AgregarProductos.hacerHover(page, "IMG_1459-427x546.jpg");
  await CategoriaPage.hacerScroll(page);

  await AgregarProductos.agregarProducto(page, "MDF 0001");
  await Carrito.validarAgregarAlCarrito(page, "MDF 0001");
  //agregar segundo producto
  await AgregarProductos.seguirComprando(page);
  await AgregarProductos.hacerHover(page, "piramide_peluche-427x546.jpg");

  await AgregarProductos.agregarProducto(page, "MDF 00010");
  await Carrito.validarAgregarAlCarrito(page, "MDF 00010");

  //verificar cantidad de items en el carrito
  const esValido = await Carrito.validarDosItems();
  expect(esValido).toBeTruthy();
  //sumar el precio de los productos
  await Carrito.sumaSubTotales();

  //verificarNombre y precios
  await Carrito.verificarNombreYPrecio("MDF 0001", 129000);
  await Carrito.verificarNombreYPrecio("MDF 00010", 260000);
});
