import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

async function entrarComoDocente(page: Page) {
  await page.getByRole('button', { name: /Acceso Docente/ }).click()
  await page.getByLabel('Correo institucional').fill('maria.garcia@etec.uba.ar')
  await page.getByLabel('Contraseña').fill('etec2025')
  await page.getByRole('button', { name: /Ingresar al panel/ }).click()
  await expect(page.getByRole('heading', { name: '¡Hola, María!' })).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('11. El campo PIN solo acepta números y máximo 4 dígitos', async ({ page }) => {
  const pin = page.getByLabel('PIN personal')

  // pressSequentially escribe tecla por tecla, como una persona
  await pin.pressSequentially('ab12')
  await expect(pin).toHaveValue('12')

  await pin.clear()
  await pin.pressSequentially('123456')
  await expect(pin).toHaveValue('1234')
})

test('12. El docente puede entrar apretando Enter', async ({ page }) => {
  await page.getByRole('button', { name: /Acceso Docente/ }).click()
  await page.getByLabel('Correo institucional').fill('maria.garcia@etec.uba.ar')
  await page.getByLabel('Contraseña').fill('etec2025')
  await page.getByLabel('Contraseña').press('Enter')
  await expect(page.getByRole('heading', { name: '¡Hola, María!' })).toBeVisible()
})

test('13. Regenerar PINs cambia los PINs del padrón', async ({ page }) => {
  await entrarComoDocente(page)
  await page.getByRole('button', { name: /Padrón de alumnos/ }).click()

  const pins = page.locator('tbody code')
  const antes = await pins.allTextContents()

  await page.getByRole('button', { name: /Regenerar PINs/ }).click()

  const despues = await pins.allTextContents()
  expect(despues).not.toEqual(antes)
  for (const pin of despues) expect(pin).toMatch(/^\d{4}$/)
})

test('14. El docente crea un cuestionario desde el editor', async ({ page }) => {
  await entrarComoDocente(page)
  await page.getByRole('button', { name: /Crear cuestionario/ }).click()

  const ventana = page.getByRole('dialog')
  await expect(ventana).toBeVisible()

  await ventana.getByLabel('Título').fill('Mi cuestionario de prueba')
  await ventana.getByLabel('Primera pregunta').fill('¿Cuánto es 2 + 2?')
  await ventana.getByRole('button', { name: /Guardar cuestionario/ }).click()

  await expect(ventana).toHaveCount(0)
  await expect(page.getByRole('status')).toContainText('Cuestionario guardado')
})

test('15. El podio muestra los ganadores y descarga el CSV', async ({ page }) => {
  await page.getByLabel('Cambiar pantalla de vista previa').selectOption('podium')

  await expect(page.locator('.podium-card.place-1')).toContainText('Lucía Benítez')
  await expect(page.locator('.podium-card.place-2')).toContainText('Mateo Alonso')
  await expect(page.locator('.podium-card.place-3')).toContainText('Valentina Castillo')

  const [descarga] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Descargar resultados CSV/ }).click(),
  ])
  expect(descarga.suggestedFilename()).toBe('resultados-trivia-etec.csv')
  const contenido = readFileSync(await descarga.path(), 'utf8')
  expect(contenido).toContain('Puesto,Alumno,Puntaje,Aciertos')
})