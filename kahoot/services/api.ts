import { pb } from '@/lib/pb'

const PB_URL = process.env.NEXT_PUBLIC_PB_URL

export type Screen =
  | 'student'
  | 'play'
  | 'teacher-login'
  | 'teacher-panel'
  | 'lobby'
  | 'game'
  | 'podium'

export interface Question {
  texto: string
  tiempo: number
  puntos: number
  opciones: string[]
  correcta: number
}
export interface Quiz {
  id: string
  titulo: string
  materia: string
  preguntas: Question[]
  updated: string
}
export interface Student {
  id: string
  nombre: string
  pin: string
}
export interface StudentName {
  id: string
  nombre: string
}
export interface Teacher {
  id: string
  name: string
  email: string
  rol: string
}
export interface PublicQuestion {
  indice: number
  total: number
  texto: string
  tiempo: number
  opciones: string[]
}
export interface Room {
  id: string
  pin: string
  estado: 'espera' | 'jugando' | 'finalizada'
  cuestionario: string
  preguntaActual: number
  fase: 'pregunta' | 'resultado'
  inicioPregunta: number
  preguntaPublica: PublicQuestion | null
  correctaActual: number
}
export interface Player {
  id: string
  sala: string
  nombre: string
  puntaje: number
}
export interface StudentSession {
  jugadorId: string
  token: string
  salaId: string
  nombre: string
}

/* ---------- utilidades ---------- */

export function errMsg(e: any): string {
  return e?.response?.message || e?.message || 'Ocurrió un error inesperado.'
}

export function watch(
  collection: string,
  topic: string,
  cb: (e: any) => void
): () => void {
  let unsub: (() => Promise<void>) | null = null
  let dead = false
  pb.collection(collection)
    .subscribe(topic, cb)
    .then((u) => {
      if (dead) u()
      else unsub = u
    })
    .catch(() => {})
  return () => {
    dead = true
    unsub?.()
  }
}

const toQuiz = (r: any): Quiz => ({
  id: r.id,
  titulo: r.titulo,
  materia: r.materia,
  preguntas: Array.isArray(r.preguntas) ? r.preguntas : [],
  updated: r.updated,
})
const toRoom = (r: any): Room => ({
  id: r.id,
  pin: r.pin,
  estado: r.estado,
  cuestionario: r.cuestionario,
  preguntaActual: Number(r.preguntaActual ?? -1),
  fase: r.fase || 'pregunta',
  inicioPregunta: Number(r.inicioPregunta ?? 0),
  preguntaPublica: r.preguntaPublica && r.preguntaPublica.texto ? r.preguntaPublica : null,
  correctaActual: Number(r.correctaActual ?? -1),
})
const toPlayer = (r: any): Player => ({
  id: r.id,
  sala: r.sala,
  nombre: r.nombre,
  puntaje: Number(r.puntaje ?? 0),
})

/* ---------- docentes ---------- */

export function currentTeacher() {
  const r = pb.authStore.record
  if (pb.authStore.isValid && r && ['docente', 'admin'].includes(String(r.rol))) {
    return { id: r.id, name: String(r.name || r.email), email: String(r.email), rol: String(r.rol) }
  }
  return null
}

export async function loginTeacher(email: string, password: string) {
  try {
    await pb.collection('users').authWithPassword(email.trim().toLowerCase(), password)
  } catch {
    throw new Error('El correo o la contraseña no son correctos.')
  }
  if (!currentTeacher()) {
    pb.authStore.clear()
    throw new Error('Esta cuenta no está habilitada como docente. Pedile a un administrador que la habilite.')
  }
}

export const logout = () => pb.authStore.clear()

export async function listTeachers(): Promise<Teacher[]> {
  const recs = await pb.collection('users').getFullList({
    filter: 'rol = "docente" || rol = "admin"',
    sort: 'name',
  })
  return recs.map((r: any) => ({ id: r.id, name: r.name || r.email, email: r.email, rol: r.rol }))
}

export async function createTeacher(name: string, email: string, password: string) {
  await pb.collection('users').create({
    name,
    email: email.trim().toLowerCase(),
    emailVisibility: true,
    password,
    passwordConfirm: password,
    rol: 'docente',
  })
}

/* ---------- cuestionarios ---------- */

export async function listQuizzes(): Promise<Quiz[]> {
  const recs = await pb.collection('cuestionarios').getFullList({ sort: '-updated' })
  return recs.map(toQuiz)
}
export async function getQuiz(id: string): Promise<Quiz> {
  return toQuiz(await pb.collection('cuestionarios').getOne(id))
}

export function normalizeQuiz(raw: any) {
  const preguntas = (Array.isArray(raw?.preguntas) ? raw.preguntas : []).map((q: any, i: number) => {
    const opciones = (Array.isArray(q?.opciones) ? q.opciones : []).map((o: any) => String(o ?? '').trim())
    const correcta = Number(q?.correcta)
    if (!String(q?.texto ?? '').trim()) throw new Error(`La pregunta ${i + 1} no tiene texto.`)
    if (opciones.length < 2 || opciones.length > 4 || opciones.some((o: string) => !o)) {
      throw new Error(`La pregunta ${i + 1} necesita entre 2 y 4 opciones completas.`)
    }
    if (!Number.isInteger(correcta) || correcta < 0 || correcta >= opciones.length) {
      throw new Error(`Marcá la respuesta correcta en la pregunta ${i + 1}.`)
    }
    return {
      texto: String(q.texto).trim(),
      tiempo: Number(q.tiempo) > 0 ? Number(q.tiempo) : 20,
      puntos: Number.isFinite(Number(q.puntos)) ? Number(q.puntos) : 1000,
      opciones,
      correcta,
    } as Question
  })
  if (!String(raw?.titulo ?? '').trim()) throw new Error('El cuestionario necesita un título.')
  if (!preguntas.length) throw new Error('Agregá al menos una pregunta.')
  return {
    titulo: String(raw.titulo).trim(),
    materia: String(raw.materia ?? '').trim() || 'GENERAL',
    preguntas,
  }
}

export async function saveQuiz(id: string | null, raw: any) {
  const data = { ...normalizeQuiz(raw), docente: pb.authStore.record?.id }
  if (id) await pb.collection('cuestionarios').update(id, data)
  else await pb.collection('cuestionarios').create(data)
}
export const deleteQuiz = (id: string) => pb.collection('cuestionarios').delete(id)

/* ---------- padrón ---------- */

const randomPin = () => String(Math.floor(1000 + Math.random() * 9000))

export async function listStudents(): Promise<Student[]> {
  const recs = await pb.collection('kahoot_estudiantes').getFullList({ sort: 'nombre' })
  return recs.map((r: any) => ({ id: r.id, nombre: r.nombre, pin: r.pin }))
}
export async function addStudents(names: string[]) {
  await Promise.all(
    names.map((nombre) => pb.collection('kahoot_estudiantes').create({ nombre, pin: randomPin() }))
  )
}
export async function regeneratePins(students: Student[]) {
  await Promise.all(
    students.map((s) => pb.collection('kahoot_estudiantes').update(s.id, { pin: randomPin() }))
  )
}
export const deleteStudent = (id: string) => pb.collection('kahoot_estudiantes').delete(id)
export async function countStudents() {
  return (await pb.collection('kahoot_estudiantes').getList(1, 1)).totalItems
}

/* ---------- alumnos (sin login de PocketBase) ---------- */

export async function fetchRoster(): Promise<StudentName[]> {
  const res = await fetch(`${PB_URL}/api/roster`)
  if (!res.ok) throw new Error('No se pudo cargar el padrón.')
  return res.json()
}

async function post(path: string, body: unknown) {
  const res = await fetch(`${PB_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'No pudimos completar la acción.')
  return data
}

export const joinRoom = (room: string, studentId: string, pin: string): Promise<StudentSession> =>
  post('/api/join', { room, studentId, pin })

export const sendAnswer = (s: StudentSession, opcion: number) =>
  post('/api/answer', { jugadorId: s.jugadorId, token: s.token, opcion })

/* ---------- salas ---------- */

export async function createRoom(quizId: string): Promise<Room> {
  for (let i = 0; i < 10; i++) {
    const pin = String(Math.floor(100000 + Math.random() * 900000))
    const taken = await pb.collection('salas').getList(1, 1, {
      filter: pb.filter('pin = {:p} && estado != "finalizada"', { p: pin }),
    })
    if (taken.totalItems) continue
    const rec = await pb.collection('salas').create({
      pin,
      estado: 'espera',
      cuestionario: quizId,
      docente: pb.authStore.record?.id,
      preguntaActual: -1,
      fase: 'pregunta',
      inicioPregunta: 0,
      correctaActual: -1,
      preguntaPublica: {},
    })
    return toRoom(rec)
  }
  throw new Error('No pudimos generar un código de sala. Probá de nuevo.')
}
export async function getRoom(id: string): Promise<Room> {
  return toRoom(await pb.collection('salas').getOne(id))
}
export async function startQuestion(room: Room, quiz: Quiz, idx: number): Promise<Room> {
  const q = quiz.preguntas[idx]
  const rec = await pb.collection('salas').update(room.id, {
    estado: 'jugando',
    preguntaActual: idx,
    fase: 'pregunta',
    inicioPregunta: Date.now(),
    correctaActual: -1,
    preguntaPublica: {
      indice: idx,
      total: quiz.preguntas.length,
      texto: q.texto,
      tiempo: q.tiempo,
      opciones: q.opciones,
    },
  })
  return toRoom(rec)
}
export async function revealQuestion(roomId: string, correcta: number) {
  await pb.collection('salas').update(roomId, { fase: 'resultado', correctaActual: correcta })
}
export async function finishRoom(roomId: string) {
  await pb.collection('salas').update(roomId, { estado: 'finalizada' })
}

/* ---------- jugadores y respuestas ---------- */

export async function listPlayers(roomId: string): Promise<Player[]> {
  const recs = await pb.collection('jugadores').getFullList({
    filter: pb.filter('sala = {:s}', { s: roomId }),
    sort: '-puntaje',
  })
  return recs.map(toPlayer)
}
export async function getPlayer(id: string): Promise<Player> {
  return toPlayer(await pb.collection('jugadores').getOne(id))
}
export const deletePlayer = (id: string) => pb.collection('jugadores').delete(id)

export async function countAnswers(roomId: string, pregunta: number) {
  const res = await pb.collection('respuestas').getList(1, 1, {
    filter: pb.filter('sala = {:s} && pregunta = {:p}', { s: roomId, p: pregunta }),
  })
  return res.totalItems
}
export async function countHits(roomId: string): Promise<Record<string, number>> {
  const recs = await pb.collection('respuestas').getFullList({
    filter: pb.filter('sala = {:s} && correcta = true', { s: roomId }),
  })
  const out: Record<string, number> = {}
  recs.forEach((r: any) => {
    out[r.jugador] = (out[r.jugador] || 0) + 1
  })
  return out
}