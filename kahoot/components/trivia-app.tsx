'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Download, FileUp, GraduationCap, LockKeyhole, LogIn, Plus, QrCode, RotateCcw, Search, Settings2, ShieldCheck, Sparkles, Trash2, Trophy, Users, X } from 'lucide-react'
import * as api from '@/services/api'
import type { Player, Question, Quiz, Room, Screen, Student, StudentName, StudentSession, Teacher } from '@/services/api'

const colors = ['#e21b3c', '#1368ce', '#d89e00', '#26890c']
const shapes = ['▲', '◆', '●', '■']

/* ---------- utilidades ---------- */

function useLive(load: () => void | Promise<void>, topics: [string, string][] = [], ms = 3000) {
  const ref = useRef(load)
  useEffect(() => {
    ref.current = load
  })
  const key = JSON.stringify(topics)
  useEffect(() => {
    const run = () => {
      Promise.resolve(ref.current()).catch(() => {})
    }
    run()
    const offs = topics.map(([c, t]) => api.watch(c, t, run))
    const timer = setInterval(run, ms)
    return () => {
      offs.forEach((off) => off())
      clearInterval(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ms])
}

function useNow(ms = 250) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

function download(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF' + content], { type }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

const secondsLeft = (room: Room, q: { tiempo: number }, now: number) =>
  Math.max(0, Math.ceil((room.inicioPregunta + q.tiempo * 1000 - now) / 1000))
const fmtPin = (pin: string) => (pin.length === 6 ? `${pin.slice(0, 3)} ${pin.slice(3)}` : pin)
const clock = (s: number) => `00:${String(s).padStart(2, '0')}`

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={`brand ${compact ? 'brand-compact' : ''}`}><span className="brand-mark">E</span><span><strong>ETEC</strong><i> · </i><b>UBA</b>{!compact && <small>ESCUELA TÉCNICA</small>}</span></div>
}

function Header({ screen, setScreen, onLogout }: { screen: Screen; setScreen: (s: Screen) => void; onLogout: () => void }) {
  let link: { label: string; action: () => void } | null = null
  if (screen === 'student') link = { label: 'Acceso Docente', action: () => setScreen('teacher-login') }
  else if (screen === 'teacher-login') link = { label: 'Volver al inicio', action: () => setScreen('student') }
  else if (screen === 'teacher-panel') link = { label: 'Cerrar sesión', action: onLogout }
  return <header className="topbar"><Brand />{link && <button className="top-link" onClick={link.action}>{link.label} <ArrowRight size={15} /></button>}</header>
}

/* ---------- alumno: ingreso ---------- */

function StudentScreen({ onJoined }: { onJoined: (s: StudentSession) => void }) {
  const [roster, setRoster] = useState<StudentName[]>([])
  const [selected, setSelected] = useState<StudentName | null>(null)
  const [query, setQuery] = useState('')
  const [pin, setPin] = useState('')
  const [room, setRoom] = useState('')
  const [notice, setNotice] = useState('')
  const [joining, setJoining] = useState(false)

  useEffect(() => {
    api.fetchRoster().then(setRoster).catch(() => setNotice('No pudimos cargar el padrón. Revisá la conexión con el servidor.'))
  }, [])

  const filtered = useMemo(() => roster.filter((s) => s.nombre.toLowerCase().includes(query.toLowerCase())), [query, roster])

  async function join() {
    const code = room.replace(/\s/g, '')
    if (!/^\d{6}$/.test(code)) return setNotice('El código de sala tiene 6 dígitos.')
    if (!selected || !/^\d{4}$/.test(pin)) return setNotice('Elegí tu nombre del padrón e ingresá tu PIN personal de 4 dígitos.')
    setJoining(true)
    setNotice('')
    try {
      onJoined(await api.joinRoom(code, selected.id, pin))
    } catch (e) {
      setNotice(api.errMsg(e))
    } finally {
      setJoining(false)
    }
  }

  return <main className="welcome-layout"><div className="welcome-copy"><div className="eyebrow"><span className="live-dot" /> APRENDER TAMBIÉN ES JUGAR</div><h1>¿Listos para<br /><em>la trivia?</em></h1><p>Entrá a la sala, encontrá tu nombre y preparate para jugar con tu curso.</p><div className="class-note"><div className="note-icon"><Users size={18} /></div><div><strong>Tu curso, en vivo</strong><span>Jugá desde tu celular con tus compañeros</span></div></div></div><section className="join-card"><div className="card-kicker"><span className="spark-icon"><Sparkles size={16} /></span> ACCESO DE ALUMNOS</div><h2>Trivia ETEC <span>· UBA</span></h2><p className="muted">Completá tus datos para entrar a jugar</p><label className="field-label" htmlFor="room">Código de sala</label><div className="room-input"><input id="room" inputMode="numeric" maxLength={7} placeholder="000 000" value={room} onChange={(e) => setRoom(e.target.value.replace(/[^\d ]/g, ''))} /><button aria-label="QR" title="Próximamente" onClick={() => setNotice('Por ahora ingresá el código a mano.')}><QrCode size={20} /></button></div><label className="field-label" htmlFor="student">Tu nombre y apellido</label><div className="student-picker"><div className="select-wrap"><Search size={17} /><input id="student" autoComplete="off" aria-label="Buscá tu nombre en el padrón" placeholder={selected?.nombre || 'Buscá tu nombre en el padrón'} value={query} onChange={(e) => { setSelected(null); setQuery(e.target.value) }} /></div>{!selected && <div className="student-options" role="listbox" aria-label="Alumnos del padrón">{filtered.slice(0, 6).map((item) => <button type="button" role="option" aria-selected="false" key={item.id} onClick={() => { setSelected(item); setQuery('') }}>{item.nombre}</button>)}{filtered.length === 0 && <span>No encontramos ese nombre en el padrón.</span>}</div>}</div><label className="field-label" htmlFor="student-pin">PIN personal</label><input className="text-input pin-input" id="student-pin" inputMode="numeric" maxLength={4} placeholder="••••" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} onKeyDown={(e) => { if (e.key === 'Enter') join() }} /><button className="primary-btn full-btn" onClick={join} disabled={joining}>{joining ? 'Validando…' : '¡Ingresar a la sala!'} <ArrowRight size={18} /></button>{notice && <p className="form-notice" role="status">{notice}</p>}<p className="security-note"><LockKeyhole size={13} /> Tu PIN personal confirma que sos vos</p></section></main>
}

/* ---------- alumno: jugando desde el celular ---------- */

function PlayScreen({ session, onExit }: { session: StudentSession; onExit: () => void }) {
  const [room, setRoom] = useState<Room | null>(null)
  const [me, setMe] = useState<Player | null>(null)
  const [position, setPosition] = useState(0)
  const [answer, setAnswer] = useState<{ q: number; o: number } | null>(null)
  const [error, setError] = useState('')
  const now = useNow()

  useLive(async () => {
    try {
      const r = await api.getRoom(session.salaId)
      setRoom(r)
      setMe(await api.getPlayer(session.jugadorId))
      if (r.estado === 'finalizada') {
        const list = await api.listPlayers(session.salaId)
        setPosition(list.findIndex((p) => p.id === session.jugadorId) + 1)
      }
    } catch {
      setError('Se perdió la conexión con la sala o la sala fue cerrada.')
    }
  }, [['salas', session.salaId]], 2000)

  const q = room?.preguntaPublica
  const answeredThis = !!q && answer?.q === q.indice

  async function pick(o: number) {
    if (!q || answeredThis) return
    setAnswer({ q: q.indice, o })
    setError('')
    try {
      await api.sendAnswer(session, o)
    } catch (e) {
      const msg = api.errMsg(e)
      if (!msg.includes('Ya respondiste')) setAnswer(null)
      setError(msg)
    }
  }

  let body
  if (!room) body = <p className="muted">Conectando…</p>
  else if (room.estado === 'espera') body = <div className="answer-feedback"><Users size={30} /><strong>¡Estás dentro, {session.nombre.split(',')[1]?.trim() || session.nombre}!</strong><span>Esperando que el docente comience la partida…</span></div>
  else if (room.estado === 'finalizada') body = <div className="answer-feedback"><Trophy size={30} /><strong>¡Partida terminada!</strong><span>Quedaste en el puesto {position || '—'} con {me?.puntaje ?? 0} puntos.</span></div>
  else if (q && room.fase === 'pregunta') {
    const left = secondsLeft(room, q, now)
    body = <>
      <p className="eyebrow dark-eyebrow">PREGUNTA {q.indice + 1} / {q.total} · <Clock3 size={13} /> {clock(left)}</p>
      <h2>{q.texto}</h2>
      {answeredThis ? <div className="answer-feedback"><Check size={30} /><strong>¡Respuesta enviada!</strong><span>Esperando al resto del curso…</span></div>
        : left === 0 ? <div className="answer-feedback"><Clock3 size={30} /><strong>¡Se acabó el tiempo!</strong></div>
        : <div className="phone-answers">{q.opciones.map((text, i) => <button key={i} style={{ backgroundColor: colors[i] }} onClick={() => pick(i)}><b>{shapes[i]}</b>{text}</button>)}</div>}
    </>
  } else if (q) {
    const mine = answer?.q === q.indice ? answer.o : null
    const ok = mine === room.correctaActual
    body = <div className="answer-feedback">
      {ok ? <Check size={30} /> : <X size={30} />}
      <strong>{ok ? '¡Correcto!' : mine === null || mine < 0 ? 'No respondiste a tiempo' : 'Respuesta incorrecta'}</strong>
      <span>La correcta era: {q.opciones[room.correctaActual]}</span>
      <span>Tu puntaje: {me?.puntaje ?? 0} pts</span>
    </div>
  } else body = <p className="muted">Preparando la pregunta…</p>

  return <main className="game-shell active-game phone-mode"><section className="phone-card"><div className="phone-top"><span className="connected"><span className="live-dot" /> Conectado en vivo</span><span>{session.nombre} · {me?.puntaje ?? 0} pts</span></div>{body}{error && <p className="form-notice" role="alert">{error}</p>}<button className="secondary-btn" onClick={onExit}>Salir de la sala</button></section></main>
}

/* ---------- docente: login ---------- */

function TeacherLogin({ onLogged }: { onLogged: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (api.currentTeacher()) onLogged()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function login() {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await api.loginTeacher(email, password)
      onLogged()
    } catch (e) {
      setError(api.errMsg(e))
    } finally {
      setLoading(false)
    }
  }

  return <main className="login-wrap"><section className="login-card"><div className="teacher-badge"><GraduationCap size={22} /></div><p className="card-kicker centered">ESPACIO DOCENTE</p><h1>Bienvenido/a</h1><p className="muted">Ingresá con una cuenta docente habilitada</p><label className="field-label" htmlFor="teacher-email">Correo institucional</label><input className="text-input" id="teacher-email" type="email" placeholder="nombre@etec.uba.ar" value={email} onChange={(e) => setEmail(e.target.value)} /><label className="field-label" htmlFor="teacher-password">Contraseña</label><input className="text-input" id="teacher-password" type="password" placeholder="Tu contraseña" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) login() }} /><button className="primary-btn full-btn" onClick={login} disabled={loading}>{loading ? 'Ingresando…' : 'Ingresar al panel'} <LogIn size={17} /></button>{error && <div className="error-box" role="alert"><ShieldCheck size={16} />{error}</div>}<div className="teacher-separation"><ShieldCheck size={15} /><span>Solo ingresan cuentas docentes dadas de alta por un administrador.</span></div></section></main>
}

/* ---------- docente: editor de cuestionarios ---------- */

const blankQuestion = (): Question => ({ texto: '', tiempo: 20, puntos: 1000, opciones: ['', '', '', ''], correcta: 0 })

function QuizEditor({ quiz, onClose, onSaved }: { quiz: Quiz | null; onClose: () => void; onSaved: (msg: string) => void }) {
  const [titulo, setTitulo] = useState(quiz?.titulo ?? '')
  const [materia, setMateria] = useState(quiz?.materia ?? '')
  const [preguntas, setPreguntas] = useState<Question[]>(quiz?.preguntas.length ? structuredClone(quiz.preguntas) : [blankQuestion()])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const patch = (i: number, p: Partial<Question>) => setPreguntas((l) => l.map((q, k) => (k === i ? { ...q, ...p } : q)))
  const setOpt = (i: number, j: number, v: string) => setPreguntas((l) => l.map((q, k) => (k === i ? { ...q, opciones: q.opciones.map((o, m) => (m === j ? v : o)) } : q)))

  async function save() {
    setSaving(true)
    setError('')
    try {
      await api.saveQuiz(quiz?.id ?? null, { titulo, materia, preguntas })
      onSaved('Cuestionario guardado.')
    } catch (e) {
      setError(api.errMsg(e))
    } finally {
      setSaving(false)
    }
  }

  return <div className="modal-backdrop" role="presentation" onClick={onClose}><section className="quiz-modal editor-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}><button className="close-modal" aria-label="Cerrar" onClick={onClose}><X size={18} /></button><div className="card-kicker">EDITOR DE CUESTIONARIO</div><h2 id="modal-title">{quiz ? 'Editar cuestionario' : 'Nuevo cuestionario'}</h2>
    <div className="modal-fields"><label>Título<input className="text-input" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Introducción a la electricidad" /></label><label>Materia<input className="text-input" value={materia} onChange={(e) => setMateria(e.target.value)} placeholder="Ej. FÍSICA" /></label></div>
    {preguntas.map((q, i) => <div className="editor-q" key={i}>
      <div className="editor-q-head"><strong>Pregunta {i + 1}</strong>{preguntas.length > 1 && <button type="button" className="icon-button" aria-label={`Quitar pregunta ${i + 1}`} onClick={() => setPreguntas((l) => l.filter((_, k) => k !== i))}><Trash2 size={16} /></button>}</div>
      <textarea className="text-input question-area" placeholder="Escribí tu pregunta…" value={q.texto} onChange={(e) => patch(i, { texto: e.target.value })} />
      <p className="muted small-hint">Tocá el botón de color para marcar la respuesta correcta.</p>
      {q.opciones.map((o, j) => <div key={j} className={`opt-row ${q.correcta === j ? 'is-correct' : ''}`}><button type="button" className="correct-toggle" style={{ background: colors[j] }} aria-pressed={q.correcta === j} title="Marcar como correcta" onClick={() => patch(i, { correcta: j })}>{q.correcta === j ? <Check size={16} /> : shapes[j]}</button><input className="text-input" placeholder={`Opción ${j + 1}`} value={o} onChange={(e) => setOpt(i, j, e.target.value)} /></div>)}
      <div className="modal-fields"><label>Tiempo (segundos)<select value={q.tiempo} onChange={(e) => patch(i, { tiempo: Number(e.target.value) })}>{[10, 15, 20, 30, 60].map((t) => <option key={t} value={t}>{t}</option>)}</select></label><label>Puntaje<select value={q.puntos} onChange={(e) => patch(i, { puntos: Number(e.target.value) })}><option value={1000}>Estándar · 1000</option><option value={2000}>Doble · 2000</option><option value={0}>Sin puntos</option></select></label></div>
    </div>)}
    <button type="button" className="secondary-btn" onClick={() => setPreguntas((l) => [...l, blankQuestion()])}><Plus size={16} /> Agregar pregunta</button>
    {error && <div className="error-box" role="alert"><ShieldCheck size={16} />{error}</div>}
    <button className="primary-btn full-btn" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar cuestionario'} <Check size={16} /></button>
  </section></div>
}

/* ---------- docente: panel ---------- */

function TeacherPanel({ onStartRoom }: { onStartRoom: (quizId: string) => Promise<void> }) {
  const me = api.currentTeacher()
  const [tab, setTab] = useState<'quizzes' | 'roster' | 'teachers'>('quizzes')
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [roster, setRoster] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState<Quiz | null | undefined>(undefined)
  const [newNames, setNewNames] = useState('')
  const [tName, setTName] = useState('')
  const [tEmail, setTEmail] = useState('')
  const [tPass, setTPass] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function loadAll() {
    try {
      const [q, s, t] = await Promise.all([api.listQuizzes(), api.listStudents(), api.listTeachers()])
      setQuizzes(q)
      setRoster(s)
      setTeachers(t)
    } catch (e) {
      setMessage(api.errMsg(e))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    loadAll()
  }, [])

  async function run(fn: () => Promise<void>, ok: string) {
    try {
      await fn()
      setMessage(ok)
      await loadAll()
    } catch (e) {
      setMessage(api.errMsg(e))
    }
  }
  const changeTab = (t: typeof tab) => { setTab(t); setMessage('') }

  async function importFile(file?: File) {
    if (!file) return
    await run(async () => {
      let raw: any
      try { raw = JSON.parse(await file.text()) } catch { throw new Error('El archivo no es un JSON válido.') }
      await api.saveQuiz(null, raw)
    }, 'Cuestionario importado.')
    if (fileRef.current) fileRef.current.value = ''
  }

  const message_ = message && <p className="inline-message" role="status">{message}</p>
  const first = (me?.name || '').split(' ')[0]

  return <main className="dashboard"><div className="dash-heading"><div><div className="eyebrow dark-eyebrow">PANEL DE GESTIÓN</div><h1>¡Hola{first ? `, ${first}` : ''}!</h1><p>Todo listo para que tu clase aprenda jugando.</p></div></div><nav className="tabs" aria-label="Secciones del panel"><button className={tab === 'quizzes' ? 'active' : ''} onClick={() => changeTab('quizzes')}><BookOpen size={17} /> Mis cuestionarios <span className="tab-count">{quizzes.length}</span></button><button className={tab === 'roster' ? 'active' : ''} onClick={() => changeTab('roster')}><Users size={17} /> Padrón de alumnos <span className="tab-count">{roster.length}</span></button><button className={tab === 'teachers' ? 'active' : ''} onClick={() => changeTab('teachers')}><ShieldCheck size={17} /> Docentes habilitados</button></nav>

    {tab === 'quizzes' && <section className="panel-content"><div className="section-head"><div><h2>Tus cuestionarios</h2><p>Elegí uno para editarlo o iniciar una partida.</p></div><div className="button-row"><input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => importFile(e.target.files?.[0])} /><button className="secondary-btn" onClick={() => fileRef.current?.click()}><FileUp size={16} /> Importar JSON</button><button className="primary-btn" onClick={() => setEditing(null)}><Plus size={17} /> Crear cuestionario</button></div></div>{loading && <p className="inline-message">Cargando…</p>}{!loading && quizzes.length === 0 && <p className="inline-message">Todavía no tenés cuestionarios. Creá el primero con “Crear cuestionario”.</p>}<div className="quiz-grid">{quizzes.map((quiz, index) => <article className="quiz-card" key={quiz.id}><div className={`quiz-art art-${index % 4}`}><span>{quiz.materia}</span><BookOpen size={25} /></div><div className="quiz-info"><div className="quiz-meta">{quiz.preguntas.length} preguntas <span>·</span> Editado {new Date(quiz.updated.replace(' ', 'T')).toLocaleDateString('es-AR')}</div><h3>{quiz.titulo}</h3><div className="quiz-actions"><button className="primary-btn small" onClick={() => onStartRoom(quiz.id).catch((e) => setMessage(api.errMsg(e)))}>Iniciar sala <ArrowRight size={15} /></button><button className="icon-button" aria-label={`Editar ${quiz.titulo}`} onClick={() => setEditing(quiz)}><Settings2 size={17} /></button><button className="icon-button" aria-label={`Exportar ${quiz.titulo}`} onClick={() => download(`${quiz.titulo}.json`, JSON.stringify({ titulo: quiz.titulo, materia: quiz.materia, preguntas: quiz.preguntas }, null, 2), 'application/json')}><Download size={17} /></button><button className="icon-button" aria-label={`Eliminar ${quiz.titulo}`} onClick={() => { if (confirm(`¿Eliminar “${quiz.titulo}”?`)) run(() => api.deleteQuiz(quiz.id).then(() => {}), 'Cuestionario eliminado.') }}><Trash2 size={17} /></button></div></div></article>)}</div>{message_}</section>}

    {tab === 'roster' && <section className="panel-content"><div className="section-head"><div><h2>Padrón de alumnos</h2><p>Alumnos registrados y sus PINs personales de acceso.</p></div><div className="button-row"><button className="secondary-btn" onClick={() => { if (confirm('Esto cambia el PIN de TODOS los alumnos. ¿Continuar?')) run(() => api.regeneratePins(roster), 'PINs regenerados.') }}><RotateCcw size={15} /> Regenerar PINs</button><button className="primary-btn" onClick={() => download('padron-pins-etec.csv', ['Nombre y apellido,PIN', ...roster.map((s) => `"${s.nombre}",${s.pin}`)].join('\n'))}><Download size={16} /> Descargar PINs CSV</button></div></div><div className="roster-import"><div><h3>Agregar alumnos al padrón</h3><p>Pegá un nombre por línea (Apellido, Nombre). El sistema genera el PIN de cada uno.</p><textarea aria-label="Nombres de alumnos" placeholder={'Alonso, Sofía\nBenítez, Mateo'} value={newNames} onChange={(e) => setNewNames(e.target.value)} /></div><button className="secondary-btn" onClick={() => { const names = newNames.split('\n').map((n) => n.trim()).filter(Boolean); if (names.length) run(async () => { await api.addStudents(names); setNewNames('') }, `${names.length} alumnos agregados.`) }}><Plus size={16} /> Agregar a la lista</button></div>{message_}<div className="table-wrap"><table><thead><tr><th>ALUMNO/A</th><th>PIN PERSONAL</th><th /></tr></thead><tbody>{roster.map((p) => <tr key={p.id}><td><span className="avatar">{p.nombre.split(/[ ,]/)[0]?.[0]}{p.nombre.split(/[ ,]+/)[1]?.[0]}</span>{p.nombre}</td><td><code>{p.pin}</code></td><td><button className="icon-button" aria-label={`Quitar ${p.nombre}`} onClick={() => run(() => api.deleteStudent(p.id).then(() => {}), 'Alumno eliminado.')}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div></section>}

    {tab === 'teachers' && <section className="panel-content"><div className="section-head"><div><h2>Docentes habilitados</h2><p>Solo las cuentas con rol docente o administrador pueden entrar a este panel.</p></div></div><div className="teacher-list">{teachers.map((t) => <div className="teacher-row" key={t.id}><span className="teacher-avatar"><GraduationCap size={18} /></span><div><strong>{t.name}</strong><small>{t.email}</small></div><span className="teacher-role">{t.rol === 'admin' ? 'Administrador' : 'Docente habilitado'}</span></div>)}</div>{me?.rol === 'admin' ? <div className="roster-import"><div><h3>Dar de alta un docente</h3><input className="text-input" placeholder="Nombre y apellido" value={tName} onChange={(e) => setTName(e.target.value)} /><input className="text-input" type="email" placeholder="correo@etec.uba.ar" value={tEmail} onChange={(e) => setTEmail(e.target.value)} /><input className="text-input" type="password" placeholder="Contraseña (mínimo 8 caracteres)" value={tPass} onChange={(e) => setTPass(e.target.value)} /></div><button className="secondary-btn" onClick={() => run(async () => { await api.createTeacher(tName, tEmail, tPass); setTName(''); setTEmail(''); setTPass('') }, 'Docente habilitado.')}><Plus size={16} /> Habilitar docente</button></div> : <div className="role-callout"><ShieldCheck size={19} /><div><strong>¿Falta un docente?</strong><span>Solo un administrador puede habilitar cuentas nuevas.</span></div></div>}{message_}</section>}

    {editing !== undefined && <QuizEditor quiz={editing} onClose={() => setEditing(undefined)} onSaved={(m) => { setEditing(undefined); setMessage(m); loadAll() }} />}
  </main>
}

/* ---------- docente: lobby ---------- */

function Lobby({ roomId, setScreen }: { roomId: string; setScreen: (s: Screen) => void }) {
  const [room, setRoom] = useState<Room | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [players, setPlayers] = useState<Player[]>([])
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')
  const quizRef = useRef<Quiz | null>(null)

  useLive(async () => {
    const r = await api.getRoom(roomId)
    setRoom(r)
    if (!quizRef.current) {
      quizRef.current = await api.getQuiz(r.cuestionario)
      setQuiz(quizRef.current)
    }
    setPlayers(await api.listPlayers(roomId))
    setTotal(await api.countStudents())
  }, [['jugadores', '*']])

  async function start() {
    if (!room || !quiz) return
    try {
      await api.startQuestion(room, quiz, 0)
      setScreen('game')
    } catch (e) {
      setError(api.errMsg(e))
    }
  }

  return <main className="game-shell"><div className="game-heading"><div><div className="eyebrow">SALA DE JUEGO <span className="live-dot" /> EN VIVO</div><h1>Esperando al curso</h1><p>{quiz ? `${quiz.titulo} · ` : ''}Compartí el PIN para que se sumen.</p></div><button className="secondary-btn light" onClick={() => setScreen('teacher-panel')}><ArrowLeft size={16} /> Panel docente</button></div><div className="lobby-main"><div className="pin-panel"><span>PIN DE LA SALA</span><strong>{room ? fmtPin(room.pin) : '···'}</strong><div className="connected"><span className="live-dot" /> {players.length} <i>/ {total}</i> alumnos conectados</div><button className="primary-btn full-btn" onClick={start} disabled={!players.length || !quiz}>Comenzar partida <ArrowRight size={17} /></button>{error && <p className="form-notice" role="alert">{error}</p>}</div><div className="attendees"><div className="attendee-header"><h2>Conectados</h2><span>{players.length} jugadores</span></div><div className="student-chips">{players.map((p, i) => <span className="student-chip" key={p.id}><i style={{ background: colors[i % 4] }}>{p.nombre[0]}</i>{p.nombre.split(',')[0]}<button aria-label={`Quitar ${p.nombre}`} onClick={() => api.deletePlayer(p.id).catch(() => {})}><X size={12} /></button></span>)}{!players.length && <p className="muted">Todavía no se conectó nadie.</p>}</div><div className="missing-note"><Users size={17} /><span><strong>{Math.max(0, total - players.length)} alumnos todavía no se conectaron</strong><small>El padrón tiene {total} estudiantes</small></span></div></div></div></main>
}

/* ---------- docente: partida en vivo ---------- */

function Game({ roomId, setScreen }: { roomId: string; setScreen: (s: Screen) => void }) {
  const [room, setRoom] = useState<Room | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [players, setPlayers] = useState<Player[]>([])
  const [answered, setAnswered] = useState(0)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const quizRef = useRef<Quiz | null>(null)
  const now = useNow()

  useLive(async () => {
    const r = await api.getRoom(roomId)
    setRoom(r)
    if (!quizRef.current) {
      quizRef.current = await api.getQuiz(r.cuestionario)
      setQuiz(quizRef.current)
    }
    setPlayers(await api.listPlayers(roomId))
    if (r.fase === 'pregunta' && r.preguntaActual >= 0) setAnswered(await api.countAnswers(roomId, r.preguntaActual))
  }, [['salas', roomId], ['jugadores', '*'], ['respuestas', '*']], 2000)

  const q = quiz && room ? quiz.preguntas[room.preguntaActual] : undefined
  const left = room && q ? secondsLeft(room, q, now) : 0
  const open = room?.fase === 'pregunta'

  async function reveal() {
    if (busy.current || !room || !q) return
    busy.current = true
    try {
      await api.revealQuestion(room.id, q.correcta)
      setRoom({ ...room, fase: 'resultado', correctaActual: q.correcta })
    } catch (e) {
      setError(api.errMsg(e))
    } finally {
      busy.current = false
    }
  }

  async function next() {
    if (busy.current || !room || !quiz) return
    busy.current = true
    try {
      const nx = room.preguntaActual + 1
      if (nx < quiz.preguntas.length) {
        setRoom(await api.startQuestion(room, quiz, nx))
        setAnswered(0)
      } else {
        await api.finishRoom(room.id)
        setScreen('podium')
      }
    } catch (e) {
      setError(api.errMsg(e))
    } finally {
      busy.current = false
    }
  }

  useEffect(() => {
    if (!room || !q || !open) return
    if (left === 0 || (players.length > 0 && answered >= players.length)) reveal()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, answered, open, room?.preguntaActual])

  if (!room || !quiz || !q) return <main className="game-shell active-game"><p className="muted">Cargando partida…</p></main>
  const last = room.preguntaActual + 1 >= quiz.preguntas.length

  return <main className="game-shell active-game"><div className="game-heading"><div><div className="eyebrow">PARTIDA EN CURSO <span className="live-dot" /></div><h1>Pregunta {room.preguntaActual + 1} <span className="question-total">/ {quiz.preguntas.length}</span></h1></div></div><div className="question-bar"><div className="timer"><Clock3 size={20} /><strong>{clock(open ? left : 0)}</strong></div><h2>{q.texto}</h2><div className="answer-counter"><strong>{answered} <i>/ {players.length}</i></strong><span>respondieron</span></div></div><div className="answer-grid">{q.opciones.map((text, i) => { const reveal_ = !open; const isRight = i === q.correcta; return <div className="answer-tile" key={i} style={{ backgroundColor: colors[i], opacity: reveal_ && !isRight ? 0.3 : 1 }}><b>{shapes[i]}</b>{text}{reveal_ && isRight && <Check size={26} />}</div> })}</div>{!open && <div className="attendees"><div className="attendee-header"><h2>Posiciones</h2></div><div className="student-chips">{players.slice(0, 5).map((p, i) => <span className="student-chip" key={p.id}><i style={{ background: colors[i % 4] }}>{i + 1}</i>{p.nombre.split(',')[0]} · {p.puntaje} pts</span>)}</div></div>}{error && <p className="form-notice" role="alert">{error}</p>}<div className="game-bottom"><span><span className="live-dot" /> Respuestas recibidas en vivo</span>{open ? <button className="primary-btn" onClick={reveal}>Mostrar respuesta <Check size={16} /></button> : <button className="primary-btn" onClick={next}>{last ? 'Ver podio' : 'Siguiente pregunta'} <ArrowRight size={16} /></button>}</div></main>
}

/* ---------- docente: podio ---------- */

function Podium({ roomId, setScreen, onReplay }: { roomId: string; setScreen: (s: Screen) => void; onReplay: (quizId: string) => Promise<void> }) {
  const [data, setData] = useState<{ quiz: Quiz; players: Player[]; hits: Record<string, number> } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      const room = await api.getRoom(roomId)
      const [quiz, players, hits] = await Promise.all([api.getQuiz(room.cuestionario), api.listPlayers(roomId), api.countHits(roomId)])
      setData({ quiz, players, hits })
    })().catch((e) => setError(api.errMsg(e)))
  }, [roomId])

  if (!data) return <main className="dashboard podium-page"><p className="muted">{error || 'Calculando resultados…'}</p></main>
  const { quiz, players, hits } = data
  const top = players.slice(0, 3).map((p, i) => ({ ...p, place: i + 1 }))
  const order = [top[1], top[0], top[2]].filter(Boolean)
  const total = quiz.preguntas.length

  return <main className="dashboard podium-page"><div className="podium-heading"><div className="trophy-icon"><Trophy size={26} /></div><div className="eyebrow dark-eyebrow">¡GRAN PARTIDA!</div><h1>Así quedó el podio</h1><p>{quiz.titulo} · {players.length} participantes</p></div><div className="podium-row">{order.map((w) => <article className={`podium-card place-${w.place}`} key={w.id}><div className="medal">{w.place}</div><span className="podium-label">{w.place === 1 ? 'CAMPEÓN/A' : `${w.place}° PUESTO`}</span><strong>{w.nombre}</strong><span className="winner-score"><Trophy size={15} /> {w.puntaje} pts</span></article>)}</div><section className="results-panel"><div className="section-head"><div><h2>Resultados de la clase</h2><p>Resumen de respuestas y puntajes</p></div><button className="secondary-btn" onClick={() => download('resultados-trivia-etec.csv', ['Puesto,Alumno,Puntaje,Aciertos', ...players.map((p, i) => `${i + 1},"${p.nombre}",${p.puntaje},${hits[p.id] || 0}`)].join('\n'))}><Download size={16} /> Descargar resultados CSV</button></div><div className="table-wrap"><table><thead><tr><th>PUESTO</th><th>ALUMNO/A</th><th>ACIERTOS</th><th>PUNTAJE</th></tr></thead><tbody>{players.map((p, i) => <tr key={p.id}><td><span className={`rank rank-${i + 1}`}>{String(i + 1).padStart(2, '0')}</span></td><td>{p.nombre}</td><td>{hits[p.id] || 0} / {total}</td><td><strong>{p.puntaje} pts</strong></td></tr>)}</tbody></table></div></section>{error && <p className="form-notice" role="alert">{error}</p>}<div className="podium-actions"><button className="secondary-btn" onClick={() => setScreen('teacher-panel')}><ArrowLeft size={16} /> Volver al panel</button><button className="primary-btn" onClick={() => onReplay(quiz.id).catch((e) => setError(api.errMsg(e)))}>Jugar otra vez <RotateCcw size={16} /></button></div></main>
}

/* ---------- app ---------- */

export function TriviaApp() {
  const [screen, setScreen] = useState<Screen>('student')
  const [roomId, setRoomId] = useState<string | null>(null)
  const [session, setSession] = useState<StudentSession | null>(null)

  async function startRoom(quizId: string) {
    const room = await api.createRoom(quizId)
    setRoomId(room.id)
    setScreen('lobby')
  }

  return <div className={`app-shell screen-${screen}`}>
    <Header screen={screen} setScreen={setScreen} onLogout={() => { api.logout(); setScreen('student') }} />
    {screen === 'student' && <StudentScreen onJoined={(s) => { setSession(s); setScreen('play') }} />}
    {screen === 'play' && session && <PlayScreen session={session} onExit={() => { setSession(null); setScreen('student') }} />}
    {screen === 'teacher-login' && <TeacherLogin onLogged={() => setScreen('teacher-panel')} />}
    {screen === 'teacher-panel' && <TeacherPanel onStartRoom={startRoom} />}
    {screen === 'lobby' && roomId && <Lobby roomId={roomId} setScreen={setScreen} />}
    {screen === 'game' && roomId && <Game roomId={roomId} setScreen={setScreen} />}
    {screen === 'podium' && roomId && <Podium roomId={roomId} setScreen={setScreen} onReplay={startRoom} />}
    <footer className="site-footer"><Brand compact /><span>Una experiencia de aprendizaje ETEC · UBA</span></footer>
  </div>
}