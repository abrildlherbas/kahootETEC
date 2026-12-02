import { test, expect, type Page } from '@playwright/test'

async function elegirAlumno(page: Page, nombre: string) {
  await page.locator('#student').fill(nombre)
  await page.getByRole('option', { name: nombre }).click()
}

async function entrarComoDocente(page: Page, email: string, password: string) {
  await page.getByRole('button', { name: /Acceso Docente/ }).click()
  await page.getByLabel('Correo institucional').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: /Ingresar al panel/ }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})
//Ese bloque sirve para evitar
//  repetir código y preparar cada prueba antes de ejecutarla.

// ---------- ALUMNOS ----------
test('1. El alumno entra a la sala con datos correctos', async ({ page }) => {
  await elegirAlumno(page, 'Alonso, Sofía')
  await page.getByLabel('PIN personal').fill('1842')
  await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  await expect(page.getByRole('heading', { name: 'Esperando al curso' })).toBeVisible()
}) ///Verifica el ingreso feliz de un alumno con nombre y PIN
/// válidos y confirma que pase a la pantalla Esperando al curso.


test('2. Rechaza un código de sala que no existe', async ({ page }) => {
  await page.getByLabel('Código de sala').fill('111 111')
  await elegirAlumno(page, 'Alonso, Sofía')
  await page.getByLabel('PIN personal').fill('1842')
  await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  await expect(page.getByRole('status')).toContainText('No encontramos esa sala')
}) ///: Comprueba que se muestre el mensaje 
 //No encontramos esa sala cuando el código de sala no existe.


test('3. Rechaza un PIN incorrecto', async ({ page }) => {
  await elegirAlumno(page, 'Alonso, Sofía')
  await page.getByLabel('PIN personal').fill('0000')
  await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  await expect(page.getByRole('status')).toContainText('PIN personal')
  await expect(page.getByRole('heading', { name: 'Esperando al curso' })).toHaveCount(0)
}) //Verifica que un PIN erróneo (0000) muestre 
  //aviso en role="status" y no permita entrar a Esperando al curso.

test('4. No deja entrar si no se eligió un nombre', async ({ page }) => {
  await page.getByLabel('PIN personal').fill('1842')
  // La lista de alumnos queda abierta y tapa el botón, así que un clic normal
  // "cae" sobre la lista. dispatchEvent('click') aprieta el botón directamente.
  await page.getByRole('button', { name: /Ingresar a la sala/ }).dispatchEvent('click')
  await expect(page.getByRole('status')).toContainText('Elegí tu nombre')
})

test('5. El buscador filtra la lista de alumnos', async ({ page }) => {
  await page.locator('#student').fill('Sofía')
  await expect(page.getByRole('option', { name: 'Alonso, Sofía' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Benítez, Mateo' })).toHaveCount(0)
}) //Verifica que escribir 'Sofía' en #student mantenga visible
 // a Alonso, Sofía y oculte o quite de la lista a Benítez, Mateo.

// ---------- DOCENTES ----------
test('6. El docente habilitado entra al panel', async ({ page }) => {
  await entrarComoDocente(page, 'maria.garcia@etec.uba.ar', 'etec2025')
  await expect(page.getByRole('heading', { name: '¡Hola, María!' })).toBeVisible()
})

test('7. Rechaza un mail @etec.uba.ar que no está habilitado', async ({ page }) => {
  await entrarComoDocente(page, 'cualquiera@etec.uba.ar', 'etec2025')
  await expect(page.getByRole('alert').filter({ hasText: 'no está habilitada' })).toBeVisible()
})

test('8. Rechaza una contraseña incorrecta', async ({ page }) => {
  await entrarComoDocente(page, 'maria.garcia@etec.uba.ar', 'clave-mala')
  await expect(page.getByRole('alert').filter({ hasText: 'no es correcta' })).toBeVisible()
})

test('9. El docente agrega alumnos al padrón', async ({ page }) => {
  await entrarComoDocente(page, 'maria.garcia@etec.uba.ar', 'etec2025')
  await page.getByRole('button', { name: /Padrón de alumnos/ }).click()
  await expect(page.locator('tbody tr')).toHaveCount(32)

  await page.getByLabel('Nombres de alumnos').fill('Prueba, Ana\nPrueba, Luis')
  await page.getByRole('button', { name: /Agregar a la lista/ }).click()

  await expect(page.getByRole('status')).toContainText('2 alumnos agregados')
  await expect(page.locator('tbody tr')).toHaveCount(34)
})

// ---------- RECORRIDO COMPLETO ----------
test('10. Recorrido completo: lobby → juego → podio', async ({ page }) => {
  await elegirAlumno(page, 'Herbas, Abril')
  await page.getByLabel('PIN personal').fill('6902')
  await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  await expect(page.getByRole('heading', { name: 'Esperando al curso' })).toBeVisible()

  await page.getByRole('button', { name: /Comenzar partida/ }).click()
  await expect(page.getByRole('heading', { name: /Pregunta 3/ })).toBeVisible()

  await page.getByRole('button', { name: /Siguiente pregunta/ }).click()
  await expect(page.getByRole('heading', { name: 'Así quedó el podio' })).toBeVisible()
})

//Prueba de punta a punta el flujo de partida: ingresa al lobby (Esperando al curso), 
// inicia el juego hasta Pregunta 3 y avanza hasta Así quedó el podio.