# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trivia.spec.ts >> 10. Recorrido completo: lobby → juego → podio
- Location: tests\trivia.spec.ts:94:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('option', { name: 'Herbas, Abril' })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]: E
        - generic [ref=e6]:
          - strong [ref=e7]: ETEC
          - text: · UBA
          - generic [ref=e8]: ESCUELA TÉCNICA
      - generic [ref=e9]:
        - generic [ref=e10]: VISTA PREVIA MVP
        - combobox "Cambiar pantalla de vista previa" [ref=e11] [cursor=pointer]:
          - option "Acceso alumno" [selected]
          - option "Login docente"
          - option "Panel docente"
          - option "Lobby de sala"
          - option "Juego activo"
          - option "Podio final"
      - button "Acceso Docente" [ref=e12] [cursor=pointer]
    - main [ref=e15]:
      - generic [ref=e16]:
        - generic [ref=e17]: APRENDER TAMBIÉN ES JUGAR
        - heading [level=1] [ref=e19]:
          - text: ¿Listos para
          - emphasis [ref=e20]: la trivia?
        - paragraph [ref=e21]: Entrá a la sala, encontrá tu nombre y preparate para jugar con tu curso.
        - generic [ref=e29]:
          - strong [ref=e30]: Tu curso, en vivo
          - generic [ref=e31]: Jugá desde tu celular con tus compañeros
      - generic [ref=e32]:
        - generic [ref=e33]: ACCESO DE ALUMNOS
        - heading "Trivia ETEC · UBA" [level=2] [ref=e38]
        - paragraph [ref=e39]: Completá tus datos para entrar a jugar
        - generic [ref=e40]: Código de sala
        - generic [ref=e41]:
          - textbox "Código de sala" [ref=e42]: 482 916
          - button "Simular acceso por QR" [ref=e43] [cursor=pointer]
        - generic [ref=e50]: Tu nombre y apellido
        - generic [ref=e51]:
          - textbox "Buscá tu nombre en el padrón" [active] [ref=e56]: Herbas, Abril
          - listbox "Alumnos del padrón" [ref=e57]:
            - generic [ref=e58]: No encontramos ese nombre en el padrón.
        - generic [ref=e59]: PIN personal
        - textbox "PIN personal" [ref=e60]:
          - /placeholder: ••••
        - button "¡Ingresar a la sala!" [ref=e61] [cursor=pointer]
        - paragraph [ref=e64]: Tu PIN personal confirma que sos vos
    - contentinfo [ref=e69]:
      - generic [ref=e70]:
        - generic [ref=e71]: E
        - generic [ref=e72]:
          - strong [ref=e73]: ETEC
          - text: · UBA
      - generic [ref=e74]: Una experiencia de aprendizaje ETEC · UBA
      - button "Ayuda" [ref=e75] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=e84] [cursor=pointer]
  - alert [ref=e88]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | 
  3   | async function elegirAlumno(page: Page, nombre: string) {
  4   |   await page.locator('#student').fill(nombre)
> 5   |   await page.getByRole('option', { name: nombre }).click()
      |                                                    ^ Error: locator.click: Test timeout of 30000ms exceeded.
  6   | }
  7   | 
  8   | async function entrarComoDocente(page: Page, email: string, password: string) {
  9   |   await page.getByRole('button', { name: /Acceso Docente/ }).click()
  10  |   await page.getByLabel('Correo institucional').fill(email)
  11  |   await page.getByLabel('Contraseña').fill(password)
  12  |   await page.getByRole('button', { name: /Ingresar al panel/ }).click()
  13  | }
  14  | 
  15  | test.beforeEach(async ({ page }) => {
  16  |   await page.goto('/')
  17  | })
  18  | //Ese bloque sirve para evitar
  19  | //  repetir código y preparar cada prueba antes de ejecutarla.
  20  | 
  21  | // ---------- ALUMNOS ----------
  22  | test('1. El alumno entra a la sala con datos correctos', async ({ page }) => {
  23  |   await elegirAlumno(page, 'Alonso, Sofía')
  24  |   await page.getByLabel('PIN personal').fill('1842')
  25  |   await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  26  |   await expect(page.getByRole('heading', { name: 'Esperando al curso' })).toBeVisible()
  27  | }) ///Verifica el ingreso feliz de un alumno con nombre y PIN
  28  | /// válidos y confirma que pase a la pantalla Esperando al curso.
  29  | 
  30  | 
  31  | test('2. Rechaza un código de sala que no existe', async ({ page }) => {
  32  |   await page.getByLabel('Código de sala').fill('111 111')
  33  |   await elegirAlumno(page, 'Alonso, Sofía')
  34  |   await page.getByLabel('PIN personal').fill('1842')
  35  |   await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  36  |   await expect(page.getByRole('status')).toContainText('No encontramos esa sala')
  37  | }) ///: Comprueba que se muestre el mensaje 
  38  |  //No encontramos esa sala cuando el código de sala no existe.
  39  | 
  40  | 
  41  | test('3. Rechaza un PIN incorrecto', async ({ page }) => {
  42  |   await elegirAlumno(page, 'Alonso, Sofía')
  43  |   await page.getByLabel('PIN personal').fill('0000')
  44  |   await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  45  |   await expect(page.getByRole('status')).toContainText('PIN personal')
  46  |   await expect(page.getByRole('heading', { name: 'Esperando al curso' })).toHaveCount(0)
  47  | }) //Verifica que un PIN erróneo (0000) muestre 
  48  |   //aviso en role="status" y no permita entrar a Esperando al curso.
  49  | 
  50  | test('4. No deja entrar si no se eligió un nombre', async ({ page }) => {
  51  |   await page.getByLabel('PIN personal').fill('1842')
  52  |   // La lista de alumnos queda abierta y tapa el botón, así que un clic normal
  53  |   // "cae" sobre la lista. dispatchEvent('click') aprieta el botón directamente.
  54  |   await page.getByRole('button', { name: /Ingresar a la sala/ }).dispatchEvent('click')
  55  |   await expect(page.getByRole('status')).toContainText('Elegí tu nombre')
  56  | })
  57  | 
  58  | test('5. El buscador filtra la lista de alumnos', async ({ page }) => {
  59  |   await page.locator('#student').fill('Sofía')
  60  |   await expect(page.getByRole('option', { name: 'Alonso, Sofía' })).toBeVisible()
  61  |   await expect(page.getByRole('option', { name: 'Benítez, Mateo' })).toHaveCount(0)
  62  | }) //Verifica que escribir 'Sofía' en #student mantenga visible
  63  |  // a Alonso, Sofía y oculte o quite de la lista a Benítez, Mateo.
  64  | 
  65  | // ---------- DOCENTES ----------
  66  | test('6. El docente habilitado entra al panel', async ({ page }) => {
  67  |   await entrarComoDocente(page, 'maria.garcia@etec.uba.ar', 'etec2025')
  68  |   await expect(page.getByRole('heading', { name: '¡Hola, María!' })).toBeVisible()
  69  | })
  70  | 
  71  | test('7. Rechaza un mail @etec.uba.ar que no está habilitado', async ({ page }) => {
  72  |   await entrarComoDocente(page, 'cualquiera@etec.uba.ar', 'etec2025')
  73  |   await expect(page.getByRole('alert').filter({ hasText: 'no está habilitada' })).toBeVisible()
  74  | })
  75  | 
  76  | test('8. Rechaza una contraseña incorrecta', async ({ page }) => {
  77  |   await entrarComoDocente(page, 'maria.garcia@etec.uba.ar', 'clave-mala')
  78  |   await expect(page.getByRole('alert').filter({ hasText: 'no es correcta' })).toBeVisible()
  79  | })
  80  | 
  81  | test('9. El docente agrega alumnos al padrón', async ({ page }) => {
  82  |   await entrarComoDocente(page, 'maria.garcia@etec.uba.ar', 'etec2025')
  83  |   await page.getByRole('button', { name: /Padrón de alumnos/ }).click()
  84  |   await expect(page.locator('tbody tr')).toHaveCount(32)
  85  | 
  86  |   await page.getByLabel('Nombres de alumnos').fill('Prueba, Ana\nPrueba, Luis')
  87  |   await page.getByRole('button', { name: /Agregar a la lista/ }).click()
  88  | 
  89  |   await expect(page.getByRole('status')).toContainText('2 alumnos agregados')
  90  |   await expect(page.locator('tbody tr')).toHaveCount(34)
  91  | })
  92  | 
  93  | // ---------- RECORRIDO COMPLETO ----------
  94  | test('10. Recorrido completo: lobby → juego → podio', async ({ page }) => {
  95  |   await elegirAlumno(page, 'Herbas, Abril')
  96  |   await page.getByLabel('PIN personal').fill('6902')
  97  |   await page.getByRole('button', { name: /Ingresar a la sala/ }).click()
  98  |   await expect(page.getByRole('heading', { name: 'Esperando al curso' })).toBeVisible()
  99  | 
  100 |   await page.getByRole('button', { name: /Comenzar partida/ }).click()
  101 |   await expect(page.getByRole('heading', { name: /Pregunta 3/ })).toBeVisible()
  102 | 
  103 |   await page.getByRole('button', { name: /Siguiente pregunta/ }).click()
  104 |   await expect(page.getByRole('heading', { name: 'Así quedó el podio' })).toBeVisible()
  105 | })
```