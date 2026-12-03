module.exports = [
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/kahoot/app/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Page
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$babel$2b$core$40$7$2e$2_49694bcb048d4d90ef37c7ad55487a22$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/kahoot/node_modules/.pnpm/next@16.4.6_@babel+core@7.2_49694bcb048d4d90ef37c7ad55487a22/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$components$2f$trivia$2d$app$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/kahoot/components/trivia-app.tsx [app-rsc] (ecmascript)");
;
;
function Page() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$babel$2b$core$40$7$2e$2_49694bcb048d4d90ef37c7ad55487a22$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$components$2f$trivia$2d$app$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["TriviaApp"], {}, void 0, false, {
        fileName: "[project]/kahoot/app/page.tsx",
        lineNumber: 4,
        columnNumber: 10
    }, this);
}
}),
"[project]/kahoot/app/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/kahoot/app/page.tsx [app-rsc] (ecmascript)"));
}),
"[project]/kahoot/components/trivia-app.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "addStudents",
    ()=>addStudents,
    "countAnswers",
    ()=>countAnswers,
    "countHits",
    ()=>countHits,
    "countStudents",
    ()=>countStudents,
    "createRoom",
    ()=>createRoom,
    "createTeacher",
    ()=>createTeacher,
    "currentTeacher",
    ()=>currentTeacher,
    "deletePlayer",
    ()=>deletePlayer,
    "deleteQuiz",
    ()=>deleteQuiz,
    "deleteStudent",
    ()=>deleteStudent,
    "errMsg",
    ()=>errMsg,
    "fetchRoster",
    ()=>fetchRoster,
    "finishRoom",
    ()=>finishRoom,
    "getPlayer",
    ()=>getPlayer,
    "getQuiz",
    ()=>getQuiz,
    "getRoom",
    ()=>getRoom,
    "joinRoom",
    ()=>joinRoom,
    "listPlayers",
    ()=>listPlayers,
    "listQuizzes",
    ()=>listQuizzes,
    "listStudents",
    ()=>listStudents,
    "listTeachers",
    ()=>listTeachers,
    "loginTeacher",
    ()=>loginTeacher,
    "logout",
    ()=>logout,
    "normalizeQuiz",
    ()=>normalizeQuiz,
    "regeneratePins",
    ()=>regeneratePins,
    "revealQuestion",
    ()=>revealQuestion,
    "saveQuiz",
    ()=>saveQuiz,
    "sendAnswer",
    ()=>sendAnswer,
    "startQuestion",
    ()=>startQuestion,
    "watch",
    ()=>watch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/kahoot/lib/pb.ts [app-rsc] (ecmascript)");
;
const PB_URL = ("TURBOPACK compile-time value", "http://127.0.0.1:8090");
function errMsg(e) {
    return e?.response?.message || e?.message || 'Ocurrió un error inesperado.';
}
function watch(collection, topic, cb) {
    let unsub = null;
    let dead = false;
    __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection(collection).subscribe(topic, cb).then((u)=>{
        if (dead) u();
        else unsub = u;
    }).catch(()=>{});
    return ()=>{
        dead = true;
        unsub?.();
    };
}
const toQuiz = (r)=>({
        id: r.id,
        titulo: r.titulo,
        materia: r.materia,
        preguntas: Array.isArray(r.preguntas) ? r.preguntas : [],
        updated: r.updated
    });
const toRoom = (r)=>({
        id: r.id,
        pin: r.pin,
        estado: r.estado,
        cuestionario: r.cuestionario,
        preguntaActual: Number(r.preguntaActual ?? -1),
        fase: r.fase || 'pregunta',
        inicioPregunta: Number(r.inicioPregunta ?? 0),
        preguntaPublica: r.preguntaPublica && r.preguntaPublica.texto ? r.preguntaPublica : null,
        correctaActual: Number(r.correctaActual ?? -1)
    });
const toPlayer = (r)=>({
        id: r.id,
        sala: r.sala,
        nombre: r.nombre,
        puntaje: Number(r.puntaje ?? 0)
    });
function currentTeacher() {
    const r = __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].authStore.record;
    if (__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].authStore.isValid && r && [
        'docente',
        'admin'
    ].includes(String(r.rol))) {
        return {
            id: r.id,
            name: String(r.name || r.email),
            email: String(r.email),
            rol: String(r.rol)
        };
    }
    return null;
}
async function loginTeacher(email, password) {
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('users').authWithPassword(email.trim().toLowerCase(), password);
    } catch  {
        throw new Error('El correo o la contraseña no son correctos.');
    }
    if (!currentTeacher()) {
        __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].authStore.clear();
        throw new Error('Esta cuenta no está habilitada como docente. Pedile a un administrador que la habilite.');
    }
}
const logout = ()=>__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].authStore.clear();
async function listTeachers() {
    const recs = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('users').getFullList({
        filter: 'rol = "docente" || rol = "admin"',
        sort: 'name'
    });
    return recs.map((r)=>({
            id: r.id,
            name: r.name || r.email,
            email: r.email,
            rol: r.rol
        }));
}
async function createTeacher(name, email, password) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('users').create({
        name,
        email: email.trim().toLowerCase(),
        emailVisibility: true,
        password,
        passwordConfirm: password,
        rol: 'docente'
    });
}
async function listQuizzes() {
    const recs = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('cuestionarios').getFullList({
        sort: '-updated'
    });
    return recs.map(toQuiz);
}
async function getQuiz(id) {
    return toQuiz(await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('cuestionarios').getOne(id));
}
function normalizeQuiz(raw) {
    const preguntas = (Array.isArray(raw?.preguntas) ? raw.preguntas : []).map((q, i)=>{
        const opciones = (Array.isArray(q?.opciones) ? q.opciones : []).map((o)=>String(o ?? '').trim());
        const correcta = Number(q?.correcta);
        if (!String(q?.texto ?? '').trim()) throw new Error(`La pregunta ${i + 1} no tiene texto.`);
        if (opciones.length < 2 || opciones.length > 4 || opciones.some((o)=>!o)) {
            throw new Error(`La pregunta ${i + 1} necesita entre 2 y 4 opciones completas.`);
        }
        if (!Number.isInteger(correcta) || correcta < 0 || correcta >= opciones.length) {
            throw new Error(`Marcá la respuesta correcta en la pregunta ${i + 1}.`);
        }
        return {
            texto: String(q.texto).trim(),
            tiempo: Number(q.tiempo) > 0 ? Number(q.tiempo) : 20,
            puntos: Number.isFinite(Number(q.puntos)) ? Number(q.puntos) : 1000,
            opciones,
            correcta
        };
    });
    if (!String(raw?.titulo ?? '').trim()) throw new Error('El cuestionario necesita un título.');
    if (!preguntas.length) throw new Error('Agregá al menos una pregunta.');
    return {
        titulo: String(raw.titulo).trim(),
        materia: String(raw.materia ?? '').trim() || 'GENERAL',
        preguntas
    };
}
async function saveQuiz(id, raw) {
    const data = {
        ...normalizeQuiz(raw),
        docente: __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].authStore.record?.id
    };
    if (id) await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('cuestionarios').update(id, data);
    else await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('cuestionarios').create(data);
}
const deleteQuiz = (id)=>__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('cuestionarios').delete(id);
/* ---------- padrón ---------- */ const randomPin = ()=>String(Math.floor(1000 + Math.random() * 9000));
async function listStudents() {
    const recs = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('kahoot_estudiantes').getFullList({
        sort: 'nombre'
    });
    return recs.map((r)=>({
            id: r.id,
            nombre: r.nombre,
            pin: r.pin
        }));
}
async function addStudents(names) {
    await Promise.all(names.map((nombre)=>__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('kahoot_estudiantes').create({
            nombre,
            pin: randomPin()
        })));
}
async function regeneratePins(students) {
    await Promise.all(students.map((s)=>__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('kahoot_estudiantes').update(s.id, {
            pin: randomPin()
        })));
}
const deleteStudent = (id)=>__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('kahoot_estudiantes').delete(id);
async function countStudents() {
    return (await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('kahoot_estudiantes').getList(1, 1)).totalItems;
}
async function fetchRoster() {
    const res = await fetch(`${PB_URL}/api/roster`);
    if (!res.ok) throw new Error('No se pudo cargar el padrón.');
    return res.json();
}
async function post(path, body) {
    const res = await fetch(`${PB_URL}${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) throw new Error(data.message || 'No pudimos completar la acción.');
    return data;
}
const joinRoom = (room, studentId, pin)=>post('/api/join', {
        room,
        studentId,
        pin
    });
const sendAnswer = (s, opcion)=>post('/api/answer', {
        jugadorId: s.jugadorId,
        token: s.token,
        opcion
    });
async function createRoom(quizId) {
    for(let i = 0; i < 10; i++){
        const pin = String(Math.floor(100000 + Math.random() * 900000));
        const taken = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('salas').getList(1, 1, {
            filter: __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].filter('pin = {:p} && estado != "finalizada"', {
                p: pin
            })
        });
        if (taken.totalItems) continue;
        const rec = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('salas').create({
            pin,
            estado: 'espera',
            cuestionario: quizId,
            docente: __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].authStore.record?.id,
            preguntaActual: -1,
            fase: 'pregunta',
            inicioPregunta: 0,
            correctaActual: -1,
            preguntaPublica: {}
        });
        return toRoom(rec);
    }
    throw new Error('No pudimos generar un código de sala. Probá de nuevo.');
}
async function getRoom(id) {
    return toRoom(await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('salas').getOne(id));
}
async function startQuestion(room, quiz, idx) {
    const q = quiz.preguntas[idx];
    const rec = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('salas').update(room.id, {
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
            opciones: q.opciones
        }
    });
    return toRoom(rec);
}
async function revealQuestion(roomId, correcta) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('salas').update(roomId, {
        fase: 'resultado',
        correctaActual: correcta
    });
}
async function finishRoom(roomId) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('salas').update(roomId, {
        estado: 'finalizada'
    });
}
async function listPlayers(roomId) {
    const recs = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('jugadores').getFullList({
        filter: __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].filter('sala = {:s}', {
            s: roomId
        }),
        sort: '-puntaje'
    });
    return recs.map(toPlayer);
}
async function getPlayer(id) {
    return toPlayer(await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('jugadores').getOne(id));
}
const deletePlayer = (id)=>__TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('jugadores').delete(id);
async function countAnswers(roomId, pregunta) {
    const res = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('respuestas').getList(1, 1, {
        filter: __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].filter('sala = {:s} && pregunta = {:p}', {
            s: roomId,
            p: pregunta
        })
    });
    return res.totalItems;
}
async function countHits(roomId) {
    const recs = await __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].collection('respuestas').getFullList({
        filter: __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$lib$2f$pb$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pb"].filter('sala = {:s} && correcta = true', {
            s: roomId
        })
    });
    const out = {};
    recs.forEach((r)=>{
        out[r.jugador] = (out[r.jugador] || 0) + 1;
    });
    return out;
}
}),
"[project]/kahoot/lib/pb.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "pb",
    ()=>pb
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$node_modules$2f2e$pnpm$2f$pocketbase$40$0$2e$29$2e$0$2f$node_modules$2f$pocketbase$2f$dist$2f$pocketbase$2e$es$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/kahoot/node_modules/.pnpm/pocketbase@0.29.0/node_modules/pocketbase/dist/pocketbase.es.mjs [app-rsc] (ecmascript)");
;
const pbUrl = process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090';
const pb = new __TURBOPACK__imported__module__$5b$project$5d2f$kahoot$2f$node_modules$2f2e$pnpm$2f$pocketbase$40$0$2e$29$2e$0$2f$node_modules$2f$pocketbase$2f$dist$2f$pocketbase$2e$es$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"](pbUrl);
pb.autoCancellation(false);
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0yp1h9bl7o8y_._.js.map