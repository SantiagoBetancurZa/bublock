// i18n.js · Slapjam #3 · rama edificio (título de trabajo «GANCHO»). Todos los textos de la interfaz HTML en seis idiomas:
// español, inglés, portugués de Brasil, chino simplificado, ruso e hindi. Dentro del lienzo no hay palabras (#44): el texto
// vive en la interfaz y siempre sale de I18N.t(). Se carga después de musica.js y antes de progreso.js; funciona solo.
//
//   I18N.t(clave, datos?)   el texto en el idioma actual; {n}, {seccion}… se rellenan con datos (los números se formatean
//                           por idioma). Si el valor es un objeto de plurales ({ one, few, many, other, zero? }) la forma
//                           sale de datos.n (o datos.cuenta) con las reglas de Intl.PluralRules de cada idioma.
//                           datos.seccion admite el id ("easy") y lo cambia por el nombre de la sección.
//   I18N.idioma / I18N.locale / I18N.IDIOMAS / I18N.poner(id) / I18N.auto() / I18N.on(fn)
//   I18N.detectar(lista)    el mejor idioma para una lista como navigator.languages ("en" si ninguno encaja)
//   I18N.numero(n) · I18N.tiempo(ms, { decimas }) · I18N.hace(ms) · I18N.plural(n)
//   I18N.fuentes(id?)       pila de familias (título y texto), peso, interlineado y la URL de Google Fonts del idioma
//   I18N.aplicar()          lang, data-idioma, data-escritura y las variables --f-titulo / --f-texto en <html>
//   I18N.traducir(raiz?)    rellena [data-i18n], [data-i18n-aria], [data-i18n-title] y [data-i18n-ph] (datos en data-i18n-datos)
//   I18N.claves() · I18N.revisar()   la lista de claves y los problemas (claves que faltan o sobran, {huecos} distintos,
//                           plurales sin todas sus formas); tools/prueba-progreso.mjs exige que revisar() venga vacío.
(function (raiz) {
  const CLAVE = "gancho:idioma"; // la preferencia elegida a mano (sin ella, el idioma del navegador)

  const IDIOMAS = [
    { id: "es", nombre: "Español" },
    { id: "en", nombre: "English" },
    { id: "pt", nombre: "Português (Brasil)" },
    { id: "zh", nombre: "简体中文" },
    { id: "ru", nombre: "Русский" },
    { id: "hi", nombre: "हिन्दी" },
  ];
  const LOCALE = { es: "es", en: "en", pt: "pt-BR", zh: "zh-Hans", ru: "ru", hi: "hi" };
  const ESCRITURA = { es: "latin", en: "latin", pt: "latin", zh: "han", ru: "cirilico", hi: "devanagari" };

  // ---------- los textos ----------
  // Claves planas con puntos. El español manda: las demás lenguas tienen exactamente sus mismas claves y sus mismos {huecos}.
  const TEXTOS = {};

  TEXTOS.es = {
    "juego.titulo": "ARRIBA EL GANCHO",
    "juego.lema": "Un botón, una grúa y un hueco por llenar.",
    "comun.volver": "Volver",
    "comun.cerrar": "Cerrar",
    "comun.aceptar": "Aceptar",
    "comun.cancelar": "Cancelar",
    "comun.siguiente": "Siguiente",
    "comun.activado": "Activado",
    "comun.desactivado": "Desactivado",
    "comun.cargando": "Cargando…",
    "comun.nuevo": "¡Nuevo!",

    "portada.jugar": "Jugar",
    "portada.continuar": "Continuar",
    "portada.continuar_detalle": "{seccion} · nivel {n}",
    "portada.secciones": "Secciones",
    "portada.ranking": "Ranking",
    "portada.ajustes": "Ajustes",
    "portada.como": "Cómo se juega",
    "portada.toca": "Toca para empezar",

    "secciones.titulo": "Elige la obra",
    "seccion.muyfacil": "Muy fácil",
    "seccion.easy": "Fácil",
    "seccion.normal": "Normal",
    "seccion.dificil": "Difícil",
    "seccion.leyenda": "Leyenda",
    "seccion.muyfacil.lema": "Para calentar la grúa",
    "seccion.easy.lema": "Primeros ganchos",
    "seccion.normal.lema": "La obra sube",
    "seccion.dificil.lema": "Sin margen de error",
    "seccion.leyenda.lema": "Solo para gruistas de leyenda",
    "seccion.bloqueada": "Bloqueada",
    "seccion.proximamente": "Próximamente",
    "seccion.requisito": "Termina «{seccion}» para abrirla",
    "seccion.disponible": "Disponible",
    "seccion.completada": "Completada",
    "seccion.mejor": "Récord: {puntos}",
    "seccion.sin_marca": "Aún sin récord",
    "seccion.progreso": "{n} de {total} niveles",
    "seccion.vidas": { one: "{n} vida", other: "{n} vidas" },
    "seccion.multiplicador": "Puntos ×{n}",
    "seccion.estrellas": { one: "{n} estrella de 3", other: "{n} estrellas de 3" },

    "niveles.titulo": "Niveles",
    "nivel.n": "Nivel {n}",
    "nivel.bloqueado": "Bloqueado",
    "nivel.requisito": "Supera el nivel anterior para abrirlo",
    "nivel.practicar": "Practicar",
    "nivel.practica": "Práctica",
    "nivel.practica_aviso": "Sin puntos ni vidas. Pistas y solución gratis.",
    "nivel.empezar_ronda": "Empezar ronda",
    "nivel.ronda_info": { one: "{total} niveles seguidos con {n} vida", other: "{total} niveles seguidos con {n} vidas" },
    "nivel.actual": "Vas aquí",
    "nivel.completado": "Superado",
    "nivel.mejor_tiempo": "Mejor tiempo: {t}",

    "hud.lienzo": "La grúa, los bloques colgados y el hueco del edificio",
    "hud.boton": "Botón de la grúa: mantén para subir, suelta para bajar, toca a un lado de tu bloque para moverlo hacia ese lado",
    "hud.vidas": { one: "{n} vida", other: "{n} vidas" },
    "hud.tiempo": "Tiempo: {t}",
    "hud.restante": "Quedan {t}",
    "hud.nivel": "Nivel {n} de {total}",
    "hud.puntos": { one: "{n} punto", other: "{n} puntos" },
    "hud.pausa": "Pausa",
    "hud.mirar_arriba": "Mirar arriba",
    "hud.mirar_abajo": "Mirar abajo",
    "hud.pistas": "Pistas usadas: {n}",
    "hud.practica": "Modo práctica",

    "pausa.titulo": "Pausa",
    "pausa.continuar": "Continuar",
    "pausa.reiniciar": "Reiniciar",
    "pausa.reiniciar_confirma": "¿Reiniciar el nivel? Empiezas de cero.",
    "pausa.pista": "Pista",
    "pausa.solucion": "Solución",
    "pausa.ajustes": "Ajustes",
    "pausa.salir": "Salir",
    "pausa.pista_coste": "Cada pista resta {n} puntos",
    "pausa.pista_gratis": "Esta pista es gratis",
    "pausa.solucion_coste": "La solución resta {n} puntos y te deja sin 3 estrellas",
    "pausa.reiniciar_coste": "En una ronda, reiniciar cuesta una vida",
    "pausa.gratis": "En práctica, pistas y solución son gratis",
    "pausa.sin_solucion": "Este nivel aún no tiene solución",
    "pausa.salir_confirma": "¿Salir? Perderás lo avanzado en esta ronda.",

    "como.titulo": "Cómo se juega",
    "como.mantener": "Mantén para subir",
    "como.soltar": "Suelta para bajar",
    "como.toque": "Toca a un lado de tu bloque: va hacia ese lado",
    "como.caras": "Los bloques se unen por sus caras planas",
    "como.figura": "Arma la figura y bájala al hueco",
    "como.mapa": "Mira el mapa antes de empezar",
    "como.plazo": "Engancha cada bloque antes de que se acabe su tiempo",
    "como.vidas": "Si la carga no cabe, el nivel vuelve a empezar",
    "como.entendido": "¡Entendido!",

    "nivel_fin.ganado": "¡Encaja!",
    "nivel_fin.tiempo": "Tiempo: {t}",
    "nivel_fin.siguiente": "Siguiente nivel",
    "nivel_fin.repetir": "Repetir",
    "nivel_fin.perdido": "¡No encaja!",
    "nivel_fin.forma": "La carga no cabe en el hueco",
    "nivel_fin.plazo": "¡Se acabó el tiempo!",
    "nivel_fin.vida_menos": "−1 vida",
    "nivel_fin.otra_vez": "Otra vez",

    "ronda.titulo": "¡Obra terminada!",
    "ronda.niveles": "Niveles",
    "ronda.vidas": "Vidas que quedan",
    "ronda.tiempo": "Bono de tiempo",
    "ronda.tiempo_total": "Tiempo total",
    "ronda.pistas": "Pistas",
    "ronda.soluciones": "Soluciones",
    "ronda.fallos": "Fallos",
    "ronda.control": "Puntos de control",
    "ronda.total": "Total",
    "ronda.estrellas": "Estrellas",
    "ronda.record": "¡Nuevo récord!",
    "ronda.desbloqueada": "¡{seccion} desbloqueada!",
    "ronda.nombre": "Tu nombre",
    "ronda.nombre_ayuda": "Para el ranking: hasta {n} letras",
    "ronda.nombre_ejemplo": "GRUISTA",
    "ronda.enviar": "Subir al ranking",
    "ronda.enviado": "¡Estás en el puesto {n}!",
    "ronda.pendiente": "Sin conexión: se enviará más tarde",
    "ronda.sin_ranking": "Con ayudas de tiempo o de velocidad, esta ronda no entra al ranking",
    "ronda.otra": "Otra ronda",
    "ronda.siguiente_seccion": "Ir a «{seccion}»",

    "sin_vidas.titulo": "¡Sin vidas!",
    "sin_vidas.texto": "La obra se quedó en el nivel {n}.",
    "sin_vidas.reintentar": "Empezar de nuevo",
    "sin_vidas.practicar": "Practicar este nivel",
    "sin_vidas.control": "Seguir desde el nivel {n}",
    "sin_vidas.control_coste": "Resta {n} puntos y deja la ronda sin 3 estrellas",
    "sin_vidas.consejo": "Consejo: mira el mapa antes de empezar.",

    "ajustes.titulo": "Ajustes",
    "ajustes.idioma": "Idioma",
    "ajustes.sonido": "Sonido",
    "ajustes.musica": "Música",
    "ajustes.efectos": "Efectos",
    "ajustes.vibracion": "Vibración",
    "ajustes.silencio": "Silenciar todo",
    "ajustes.porcentaje": "{n} %",
    "ajustes.accesibilidad": "Accesibilidad",
    "ajustes.restablecer": "Restablecer progreso",
    "ajustes.restablecer_confirma": "¿Borrar todo tu progreso? Secciones, estrellas y récords vuelven a cero. No se puede deshacer.",
    "ajustes.restablecer_si": "Sí, borrar",
    "ajustes.restablecido": "Progreso borrado",

    "acc.contraste": "Alto contraste",
    "acc.movimiento": "Reducir movimiento",
    "acc.texto": "Texto grande",
    "acc.daltonismo": "Modo para daltonismo",
    "acc.plazo": "Más tiempo por bloque",
    "acc.plazo_1": "×1",
    "acc.plazo_15": "×1,5",
    "acc.plazo_2": "×2",
    "acc.plazo_inf": "Sin límite",
    "acc.plazo_aviso": "Con más tiempo, las rondas abren secciones pero no entran al ranking.",
    "acc.velocidad": "Velocidad del juego",
    "acc.velocidad_aviso": "Por debajo de 100 %, las rondas abren secciones pero no entran al ranking.",

    "ranking.titulo": "Ranking",
    "ranking.general": "General",
    "ranking.puesto": "Puesto",
    "ranking.jugador": "Jugador",
    "ranking.puntos": "Puntos",
    "ranking.tiempo": "Tiempo",
    "ranking.tu": "Tú",
    "ranking.cargando": "Cargando ranking…",
    "ranking.vacio": "Aún no hay marcas. ¡Pon la primera!",
    "ranking.sin_conexion": "Sin conexión: ves las marcas de este dispositivo",
    "ranking.actualizado": "Actualizado {hace}",
    "ranking.local": "Este dispositivo",
    "ranking.mundial": "Mundial",
    "ranking.pendiente": "Pendiente de envío",

    "tiempo.ahora": "ahora mismo",
    "tiempo.hace_s": "hace {n} s",
    "tiempo.hace_min": "hace {n} min",
    "tiempo.hace_h": "hace {n} h",
    "tiempo.hace_d": { one: "hace {n} día", other: "hace {n} días" },

    "forma.caja": "Caja",
    "forma.tri": "Escuadra",
    "forma.tri2": "Alero",
    "forma.tri3": "Rampa",
    "forma.tri4": "Visera",
    "forma.domo": "Domo",
    "forma.arco": "Arco",
    "forma.punta": "Punta",
    "forma.cuna": "Cuna",

    "aviso.sin_guardado": "Este navegador no deja guardar: tu progreso se perderá al cerrar.",
    "aviso.sin_conexion": "Sin conexión",
    "aviso.conectado": "Conexión recuperada",
    "aviso.bloqueado": "Aún está bloqueado",
    "aviso.pista": "Pista: −{n} puntos",
    "aviso.solucion": "Solución: −{n} puntos",
    "aviso.sin_pistas": "Ya viste todas las pistas",
    "aviso.idioma": "Idioma: {idioma}",
    "aviso.girar": "Gira el móvil: se juega en vertical",
    "aviso.vidas": { one: "¡Te queda {n} vida!", other: "Te quedan {n} vidas" },
    "aviso.nombre": "Escribe un nombre para el ranking",
    "aviso.guardado": "Progreso guardado",
  };

  TEXTOS.en = {
    "juego.titulo": "ARRIBA EL GANCHO",
    "juego.lema": "One button. One crane. One gap to fill.",
    "comun.volver": "Back",
    "comun.cerrar": "Close",
    "comun.aceptar": "OK",
    "comun.cancelar": "Cancel",
    "comun.siguiente": "Next",
    "comun.activado": "On",
    "comun.desactivado": "Off",
    "comun.cargando": "Loading…",
    "comun.nuevo": "New!",

    "portada.jugar": "Play",
    "portada.continuar": "Continue",
    "portada.continuar_detalle": "{seccion} · level {n}",
    "portada.secciones": "Stages",
    "portada.ranking": "Leaderboard",
    "portada.ajustes": "Settings",
    "portada.como": "How to play",
    "portada.toca": "Tap to start",

    "secciones.titulo": "Pick a job site",
    "seccion.muyfacil": "Very easy",
    "seccion.easy": "Easy",
    "seccion.normal": "Normal",
    "seccion.dificil": "Hard",
    "seccion.leyenda": "Legend",
    "seccion.muyfacil.lema": "Warm up the crane",
    "seccion.easy.lema": "Learn the ropes",
    "seccion.normal.lema": "The site gets busy",
    "seccion.dificil.lema": "No room for error",
    "seccion.leyenda.lema": "Master operators only",
    "seccion.bloqueada": "Locked",
    "seccion.proximamente": "Coming soon",
    "seccion.requisito": "Finish {seccion} to unlock",
    "seccion.disponible": "Open",
    "seccion.completada": "Cleared",
    "seccion.mejor": "Best: {puntos}",
    "seccion.sin_marca": "No record yet",
    "seccion.progreso": "{n} of {total} levels",
    "seccion.vidas": { one: "{n} life", other: "{n} lives" },
    "seccion.multiplicador": "Points ×{n}",
    "seccion.estrellas": { one: "{n} of 3 stars", other: "{n} of 3 stars" },

    "niveles.titulo": "Levels",
    "nivel.n": "Level {n}",
    "nivel.bloqueado": "Locked",
    "nivel.requisito": "Clear the previous level to unlock it",
    "nivel.practicar": "Practice",
    "nivel.practica": "Practice",
    "nivel.practica_aviso": "No points, no lives. Free hints and solution.",
    "nivel.empezar_ronda": "Start run",
    "nivel.ronda_info": { one: "{total} levels in a row with {n} life", other: "{total} levels in a row with {n} lives" },
    "nivel.actual": "You're here",
    "nivel.completado": "Cleared",
    "nivel.mejor_tiempo": "Best time: {t}",

    "hud.lienzo": "The crane, the hanging blocks and the gap in the building",
    "hud.boton": "Crane button: hold to rise, release to drop, tap beside your block to move it that way",
    "hud.vidas": { one: "{n} life", other: "{n} lives" },
    "hud.tiempo": "Time: {t}",
    "hud.restante": "{t} left",
    "hud.nivel": "Level {n} of {total}",
    "hud.puntos": { one: "{n} point", other: "{n} points" },
    "hud.pausa": "Pause",
    "hud.mirar_arriba": "Look up",
    "hud.mirar_abajo": "Look down",
    "hud.pistas": "Hints used: {n}",
    "hud.practica": "Practice mode",

    "pausa.titulo": "Paused",
    "pausa.continuar": "Resume",
    "pausa.reiniciar": "Restart",
    "pausa.reiniciar_confirma": "Restart the level? You start from scratch.",
    "pausa.pista": "Hint",
    "pausa.solucion": "Solution",
    "pausa.ajustes": "Settings",
    "pausa.salir": "Quit",
    "pausa.pista_coste": "Each hint costs {n} points",
    "pausa.pista_gratis": "This hint is free",
    "pausa.solucion_coste": "The solution costs {n} points and rules out 3 stars",
    "pausa.reiniciar_coste": "In a run, restarting costs a life",
    "pausa.gratis": "Hints and solution are free in practice",
    "pausa.sin_solucion": "No solution for this level yet",
    "pausa.salir_confirma": "Quit? You'll lose this run's progress.",

    "como.titulo": "How to play",
    "como.mantener": "Hold to rise",
    "como.soltar": "Release to drop",
    "como.toque": "Tap beside your block: it moves that way",
    "como.caras": "Blocks join by their flat faces",
    "como.figura": "Build the shape and lower it into the gap",
    "como.mapa": "Check the map before you start",
    "como.plazo": "Hook each block before its time runs out",
    "como.vidas": "If the load doesn't fit, the level starts over",
    "como.entendido": "Got it!",

    "nivel_fin.ganado": "Perfect fit!",
    "nivel_fin.tiempo": "Time: {t}",
    "nivel_fin.siguiente": "Next level",
    "nivel_fin.repetir": "Replay",
    "nivel_fin.perdido": "Doesn't fit!",
    "nivel_fin.forma": "The load doesn't fit the gap",
    "nivel_fin.plazo": "Time's up!",
    "nivel_fin.vida_menos": "−1 life",
    "nivel_fin.otra_vez": "Try again",

    "ronda.titulo": "Job done!",
    "ronda.niveles": "Levels",
    "ronda.vidas": "Lives left",
    "ronda.tiempo": "Time bonus",
    "ronda.tiempo_total": "Total time",
    "ronda.pistas": "Hints",
    "ronda.soluciones": "Solutions",
    "ronda.fallos": "Fails",
    "ronda.control": "Checkpoints",
    "ronda.total": "Total",
    "ronda.estrellas": "Stars",
    "ronda.record": "New record!",
    "ronda.desbloqueada": "{seccion} unlocked!",
    "ronda.nombre": "Your name",
    "ronda.nombre_ayuda": "For the leaderboard: up to {n} characters",
    "ronda.nombre_ejemplo": "OPERATOR",
    "ronda.enviar": "Post score",
    "ronda.enviado": "You're #{n}!",
    "ronda.pendiente": "Offline: it'll be sent later",
    "ronda.sin_ranking": "With time or speed assists, this run doesn't enter the leaderboard",
    "ronda.otra": "New run",
    "ronda.siguiente_seccion": "Go to {seccion}",

    "sin_vidas.titulo": "Out of lives!",
    "sin_vidas.texto": "Work stopped at level {n}.",
    "sin_vidas.reintentar": "Start over",
    "sin_vidas.practicar": "Practice this level",
    "sin_vidas.control": "Continue from level {n}",
    "sin_vidas.control_coste": "Costs {n} points and rules out 3 stars",
    "sin_vidas.consejo": "Tip: check the map before you start.",

    "ajustes.titulo": "Settings",
    "ajustes.idioma": "Language",
    "ajustes.sonido": "Sound",
    "ajustes.musica": "Music",
    "ajustes.efectos": "Effects",
    "ajustes.vibracion": "Vibration",
    "ajustes.silencio": "Mute all",
    "ajustes.porcentaje": "{n}%",
    "ajustes.accesibilidad": "Accessibility",
    "ajustes.restablecer": "Reset progress",
    "ajustes.restablecer_confirma": "Erase all your progress? Stages, stars and records go back to zero. This can't be undone.",
    "ajustes.restablecer_si": "Yes, erase",
    "ajustes.restablecido": "Progress erased",

    "acc.contraste": "High contrast",
    "acc.movimiento": "Reduce motion",
    "acc.texto": "Large text",
    "acc.daltonismo": "Colorblind mode",
    "acc.plazo": "More time per block",
    "acc.plazo_1": "×1",
    "acc.plazo_15": "×1.5",
    "acc.plazo_2": "×2",
    "acc.plazo_inf": "No limit",
    "acc.plazo_aviso": "With extra time, runs unlock sections but don't enter the leaderboard.",
    "acc.velocidad": "Game speed",
    "acc.velocidad_aviso": "Below 100%, runs unlock sections but don't enter the leaderboard.",

    "ranking.titulo": "Leaderboard",
    "ranking.general": "Overall",
    "ranking.puesto": "Rank",
    "ranking.jugador": "Player",
    "ranking.puntos": "Points",
    "ranking.tiempo": "Time",
    "ranking.tu": "You",
    "ranking.cargando": "Loading leaderboard…",
    "ranking.vacio": "No scores yet. Be the first!",
    "ranking.sin_conexion": "Offline: showing scores from this device",
    "ranking.actualizado": "Updated {hace}",
    "ranking.local": "This device",
    "ranking.mundial": "Worldwide",
    "ranking.pendiente": "Waiting to send",

    "tiempo.ahora": "just now",
    "tiempo.hace_s": "{n}s ago",
    "tiempo.hace_min": "{n} min ago",
    "tiempo.hace_h": "{n}h ago",
    "tiempo.hace_d": { one: "{n} day ago", other: "{n} days ago" },

    "forma.caja": "Block",
    "forma.tri": "Wedge",
    "forma.tri2": "Eave",
    "forma.tri3": "Ramp",
    "forma.tri4": "Overhang",
    "forma.domo": "Dome",
    "forma.arco": "Arch",
    "forma.punta": "Spike",
    "forma.cuna": "Cradle",

    "aviso.sin_guardado": "This browser can't save: your progress will be lost when you close it.",
    "aviso.sin_conexion": "Offline",
    "aviso.conectado": "Back online",
    "aviso.bloqueado": "Still locked",
    "aviso.pista": "Hint: −{n} points",
    "aviso.solucion": "Solution: −{n} points",
    "aviso.sin_pistas": "You've seen every hint",
    "aviso.idioma": "Language: {idioma}",
    "aviso.girar": "Turn your phone upright to play",
    "aviso.vidas": { one: "Only {n} life left!", other: "{n} lives left" },
    "aviso.nombre": "Enter a name for the leaderboard",
    "aviso.guardado": "Progress saved",
  };

  TEXTOS.pt = {
    "juego.titulo": "ARRIBA EL GANCHO",
    "juego.lema": "Um botão, um guindaste e um vão para preencher.",
    "comun.volver": "Voltar",
    "comun.cerrar": "Fechar",
    "comun.aceptar": "OK",
    "comun.cancelar": "Cancelar",
    "comun.siguiente": "Próximo",
    "comun.activado": "Ligado",
    "comun.desactivado": "Desligado",
    "comun.cargando": "Carregando…",
    "comun.nuevo": "Novo!",

    "portada.jugar": "Jogar",
    "portada.continuar": "Continuar",
    "portada.continuar_detalle": "{seccion} · fase {n}",
    "portada.secciones": "Etapas",
    "portada.ranking": "Ranking",
    "portada.ajustes": "Configurações",
    "portada.como": "Como jogar",
    "portada.toca": "Toque para começar",

    "secciones.titulo": "Escolha a obra",
    "seccion.muyfacil": "Muito fácil",
    "seccion.easy": "Fácil",
    "seccion.normal": "Normal",
    "seccion.dificil": "Difícil",
    "seccion.leyenda": "Lenda",
    "seccion.muyfacil.lema": "Aquecendo o guindaste",
    "seccion.easy.lema": "Pegando o jeito",
    "seccion.normal.lema": "A obra cresce",
    "seccion.dificil.lema": "Sem margem para erro",
    "seccion.leyenda.lema": "Só para lendas do guindaste",
    "seccion.bloqueada": "Bloqueada",
    "seccion.proximamente": "Em breve",
    "seccion.requisito": "Termine “{seccion}” para liberar",
    "seccion.disponible": "Disponível",
    "seccion.completada": "Concluída",
    "seccion.mejor": "Recorde: {puntos}",
    "seccion.sin_marca": "Ainda sem recorde",
    "seccion.progreso": "{n} de {total} fases",
    "seccion.vidas": { zero: "{n} vidas", one: "{n} vida", other: "{n} vidas" },
    "seccion.multiplicador": "Pontos ×{n}",
    "seccion.estrellas": { one: "{n} de 3 estrelas", other: "{n} de 3 estrelas" },

    "niveles.titulo": "Fases",
    "nivel.n": "Fase {n}",
    "nivel.bloqueado": "Bloqueada",
    "nivel.requisito": "Conclua a fase anterior para abri-la",
    "nivel.practicar": "Treinar",
    "nivel.practica": "Treino",
    "nivel.practica_aviso": "Sem pontos nem vidas. Dicas e solução grátis.",
    "nivel.empezar_ronda": "Começar partida",
    "nivel.ronda_info": { zero: "{total} fases seguidas com {n} vidas", one: "{total} fases seguidas com {n} vida", other: "{total} fases seguidas com {n} vidas" },
    "nivel.actual": "Você está aqui",
    "nivel.completado": "Concluída",
    "nivel.mejor_tiempo": "Melhor tempo: {t}",

    "hud.lienzo": "O guindaste, os blocos pendurados e o vão do prédio",
    "hud.boton": "Botão do guindaste: segure para subir, solte para descer, toque ao lado do seu bloco para movê-lo para esse lado",
    "hud.vidas": { zero: "{n} vidas", one: "{n} vida", other: "{n} vidas" },
    "hud.tiempo": "Tempo: {t}",
    "hud.restante": "Restam {t}",
    "hud.nivel": "Fase {n} de {total}",
    "hud.puntos": { zero: "{n} pontos", one: "{n} ponto", other: "{n} pontos" },
    "hud.pausa": "Pausar",
    "hud.mirar_arriba": "Olhar para cima",
    "hud.mirar_abajo": "Olhar para baixo",
    "hud.pistas": "Dicas usadas: {n}",
    "hud.practica": "Modo treino",

    "pausa.titulo": "Pausa",
    "pausa.continuar": "Continuar",
    "pausa.reiniciar": "Reiniciar",
    "pausa.reiniciar_confirma": "Reiniciar o nível? Você começa do zero.",
    "pausa.pista": "Dica",
    "pausa.solucion": "Solução",
    "pausa.ajustes": "Configurações",
    "pausa.salir": "Sair",
    "pausa.pista_coste": "Cada dica tira {n} pontos",
    "pausa.pista_gratis": "Esta dica é grátis",
    "pausa.solucion_coste": "A solução tira {n} pontos e impede as 3 estrelas",
    "pausa.reiniciar_coste": "Numa partida, reiniciar custa uma vida",
    "pausa.gratis": "No treino, dicas e solução são grátis",
    "pausa.sin_solucion": "Esta fase ainda não tem solução",
    "pausa.salir_confirma": "Sair? Você vai perder o avanço desta partida.",

    "como.titulo": "Como jogar",
    "como.mantener": "Segure para subir",
    "como.soltar": "Solte para descer",
    "como.toque": "Toque ao lado do seu bloco: ele vai para esse lado",
    "como.caras": "Os blocos se unem pelas faces retas",
    "como.figura": "Monte a figura e encaixe no vão",
    "como.mapa": "Olhe o mapa antes de começar",
    "como.plazo": "Pegue cada bloco antes que o tempo dele acabe",
    "como.vidas": "Se a carga não couber, a fase recomeça",
    "como.entendido": "Entendi!",

    "nivel_fin.ganado": "Encaixou!",
    "nivel_fin.tiempo": "Tempo: {t}",
    "nivel_fin.siguiente": "Próxima fase",
    "nivel_fin.repetir": "Repetir",
    "nivel_fin.perdido": "Não encaixa!",
    "nivel_fin.forma": "A carga não cabe no vão",
    "nivel_fin.plazo": "O tempo acabou!",
    "nivel_fin.vida_menos": "−1 vida",
    "nivel_fin.otra_vez": "De novo",

    "ronda.titulo": "Obra concluída!",
    "ronda.niveles": "Fases",
    "ronda.vidas": "Vidas restantes",
    "ronda.tiempo": "Bônus de tempo",
    "ronda.tiempo_total": "Tempo total",
    "ronda.pistas": "Dicas",
    "ronda.soluciones": "Soluções",
    "ronda.fallos": "Falhas",
    "ronda.control": "Pontos de controle",
    "ronda.total": "Total",
    "ronda.estrellas": "Estrelas",
    "ronda.record": "Novo recorde!",
    "ronda.desbloqueada": "Obra “{seccion}” liberada!",
    "ronda.nombre": "Seu nome",
    "ronda.nombre_ayuda": "Para o ranking: até {n} letras",
    "ronda.nombre_ejemplo": "OPERADOR",
    "ronda.enviar": "Enviar ao ranking",
    "ronda.enviado": "Você ficou em {n}º!",
    "ronda.pendiente": "Sem conexão: enviaremos depois",
    "ronda.sin_ranking": "Com ajudas de tempo ou de velocidade, esta partida não entra no ranking",
    "ronda.otra": "Outra partida",
    "ronda.siguiente_seccion": "Ir para «{seccion}»",

    "sin_vidas.titulo": "Sem vidas!",
    "sin_vidas.texto": "A obra parou na fase {n}.",
    "sin_vidas.reintentar": "Recomeçar",
    "sin_vidas.practicar": "Treinar esta fase",
    "sin_vidas.control": "Continuar da fase {n}",
    "sin_vidas.control_coste": "Custa {n} pontos e tira as 3 estrelas",
    "sin_vidas.consejo": "Dica: olhe o mapa antes de começar.",

    "ajustes.titulo": "Configurações",
    "ajustes.idioma": "Idioma",
    "ajustes.sonido": "Som",
    "ajustes.musica": "Música",
    "ajustes.efectos": "Efeitos",
    "ajustes.vibracion": "Vibração",
    "ajustes.silencio": "Silenciar tudo",
    "ajustes.porcentaje": "{n}%",
    "ajustes.accesibilidad": "Acessibilidade",
    "ajustes.restablecer": "Apagar progresso",
    "ajustes.restablecer_confirma": "Apagar todo o seu progresso? Etapas, estrelas e recordes voltam a zero. Não dá para desfazer.",
    "ajustes.restablecer_si": "Sim, apagar",
    "ajustes.restablecido": "Progresso apagado",

    "acc.contraste": "Alto contraste",
    "acc.movimiento": "Reduzir movimento",
    "acc.texto": "Texto grande",
    "acc.daltonismo": "Modo daltônico",
    "acc.plazo": "Mais tempo por bloco",
    "acc.plazo_1": "×1",
    "acc.plazo_15": "×1,5",
    "acc.plazo_2": "×2",
    "acc.plazo_inf": "Sem limite",
    "acc.plazo_aviso": "Com mais tempo, as partidas liberam obras, mas não entram no ranking.",
    "acc.velocidad": "Velocidade do jogo",
    "acc.velocidad_aviso": "Abaixo de 100%, as partidas liberam obras, mas não entram no ranking.",

    "ranking.titulo": "Ranking",
    "ranking.general": "Geral",
    "ranking.puesto": "Posição",
    "ranking.jugador": "Jogador",
    "ranking.puntos": "Pontos",
    "ranking.tiempo": "Tempo",
    "ranking.tu": "Você",
    "ranking.cargando": "Carregando ranking…",
    "ranking.vacio": "Nenhum recorde ainda. Seja o primeiro!",
    "ranking.sin_conexion": "Sem conexão: mostrando recordes deste aparelho",
    "ranking.actualizado": "Atualizado {hace}",
    "ranking.local": "Este aparelho",
    "ranking.mundial": "Mundial",
    "ranking.pendiente": "Aguardando envio",

    "tiempo.ahora": "agora mesmo",
    "tiempo.hace_s": "há {n} s",
    "tiempo.hace_min": "há {n} min",
    "tiempo.hace_h": "há {n} h",
    "tiempo.hace_d": { one: "há {n} dia", other: "há {n} dias" },

    "forma.caja": "Caixa",
    "forma.tri": "Esquadro",
    "forma.tri2": "Beiral",
    "forma.tri3": "Rampa",
    "forma.tri4": "Marquise",
    "forma.domo": "Cúpula",
    "forma.arco": "Arco",
    "forma.punta": "Ponta",
    "forma.cuna": "Berço",

    "aviso.sin_guardado": "Este navegador não salva: seu progresso some ao fechar.",
    "aviso.sin_conexion": "Sem conexão",
    "aviso.conectado": "Conexão de volta",
    "aviso.bloqueado": "Ainda bloqueado",
    "aviso.pista": "Dica: −{n} pontos",
    "aviso.solucion": "Solução: −{n} pontos",
    "aviso.sin_pistas": "Você já viu todas as dicas",
    "aviso.idioma": "Idioma: {idioma}",
    "aviso.girar": "Vire o celular: o jogo é na vertical",
    "aviso.vidas": { zero: "Restam {n} vidas", one: "Só resta {n} vida!", other: "Restam {n} vidas" },
    "aviso.nombre": "Digite um nome para o ranking",
    "aviso.guardado": "Progresso salvo",
  };

  TEXTOS.zh = {
    "juego.titulo": "ARRIBA EL GANCHO",
    "juego.lema": "一个按键，一台吊车，一个要填满的缺口。",
    "comun.volver": "返回",
    "comun.cerrar": "关闭",
    "comun.aceptar": "确定",
    "comun.cancelar": "取消",
    "comun.siguiente": "下一步",
    "comun.activado": "开",
    "comun.desactivado": "关",
    "comun.cargando": "加载中…",
    "comun.nuevo": "新纪录！",

    "portada.jugar": "开始游戏",
    "portada.continuar": "继续",
    "portada.continuar_detalle": "{seccion} · 第 {n} 关",
    "portada.secciones": "工地",
    "portada.ranking": "排行榜",
    "portada.ajustes": "设置",
    "portada.como": "玩法",
    "portada.toca": "点击开始",

    "secciones.titulo": "选择工地",
    "seccion.muyfacil": "非常简单",
    "seccion.easy": "简单",
    "seccion.normal": "普通",
    "seccion.dificil": "困难",
    "seccion.leyenda": "传奇",
    "seccion.muyfacil.lema": "先让吊车热热身",
    "seccion.easy.lema": "新手上路",
    "seccion.normal.lema": "工程加码",
    "seccion.dificil.lema": "不容半点差错",
    "seccion.leyenda.lema": "传奇吊装师专属",
    "seccion.bloqueada": "未解锁",
    "seccion.proximamente": "即将推出",
    "seccion.requisito": "通关「{seccion}」后解锁",
    "seccion.disponible": "可挑战",
    "seccion.completada": "已通关",
    "seccion.mejor": "最高分：{puntos}",
    "seccion.sin_marca": "暂无纪录",
    "seccion.progreso": "{n}/{total} 关",
    "seccion.vidas": "{n} 条命",
    "seccion.multiplicador": "积分 ×{n}",
    "seccion.estrellas": "{n}/3 星",

    "niveles.titulo": "关卡",
    "nivel.n": "第 {n} 关",
    "nivel.bloqueado": "未解锁",
    "nivel.requisito": "通过上一关即可解锁",
    "nivel.practicar": "练习",
    "nivel.practica": "练习",
    "nivel.practica_aviso": "不计分，不扣命，提示和答案免费。",
    "nivel.empezar_ronda": "开始挑战",
    "nivel.ronda_info": "连闯 {total} 关，共 {n} 条命",
    "nivel.actual": "当前",
    "nivel.completado": "已通过",
    "nivel.mejor_tiempo": "最快：{t}",

    "hud.lienzo": "吊车、悬挂的方块和楼顶的缺口",
    "hud.boton": "吊车按键：按住上升，松开下降，轻点方块的左侧或右侧即向那边移动",
    "hud.vidas": "{n} 条命",
    "hud.tiempo": "用时：{t}",
    "hud.restante": "剩余 {t}",
    "hud.nivel": "第 {n} 关，共 {total} 关",
    "hud.puntos": "{n} 分",
    "hud.pausa": "暂停",
    "hud.mirar_arriba": "向上看",
    "hud.mirar_abajo": "向下看",
    "hud.pistas": "已用提示：{n}",
    "hud.practica": "练习模式",

    "pausa.titulo": "暂停",
    "pausa.continuar": "继续",
    "pausa.reiniciar": "重来",
    "pausa.reiniciar_confirma": "重新开始本关？从头再来。",
    "pausa.pista": "提示",
    "pausa.solucion": "答案",
    "pausa.ajustes": "设置",
    "pausa.salir": "退出",
    "pausa.pista_coste": "每次提示扣 {n} 分",
    "pausa.pista_gratis": "这条提示免费",
    "pausa.solucion_coste": "查看答案扣 {n} 分，且无法获得 3 星",
    "pausa.reiniciar_coste": "挑战中重来会扣一条命",
    "pausa.gratis": "练习时提示和答案免费",
    "pausa.sin_solucion": "本关暂无答案",
    "pausa.salir_confirma": "确定退出？本次挑战的进度将丢失。",

    "como.titulo": "玩法",
    "como.mantener": "按住上升",
    "como.soltar": "松开下降",
    "como.toque": "轻点方块一侧：方块移向那边",
    "como.caras": "方块靠平整的面拼接",
    "como.figura": "拼出图形，放进缺口",
    "como.mapa": "开始前先看地图",
    "como.plazo": "在时限内勾住每个方块",
    "como.vidas": "装不进去就重新开始本关",
    "como.entendido": "明白了！",

    "nivel_fin.ganado": "完美嵌入！",
    "nivel_fin.tiempo": "用时：{t}",
    "nivel_fin.siguiente": "下一关",
    "nivel_fin.repetir": "再玩一次",
    "nivel_fin.perdido": "装不进！",
    "nivel_fin.forma": "货物塞不进缺口",
    "nivel_fin.plazo": "时间到！",
    "nivel_fin.vida_menos": "−1 命",
    "nivel_fin.otra_vez": "再来",

    "ronda.titulo": "工程完工！",
    "ronda.niveles": "关卡",
    "ronda.vidas": "剩余生命",
    "ronda.tiempo": "时间奖励",
    "ronda.tiempo_total": "总用时",
    "ronda.pistas": "提示",
    "ronda.soluciones": "答案",
    "ronda.fallos": "失败",
    "ronda.control": "检查点",
    "ronda.total": "总分",
    "ronda.estrellas": "星级",
    "ronda.record": "新纪录！",
    "ronda.desbloqueada": "「{seccion}」已解锁！",
    "ronda.nombre": "你的名字",
    "ronda.nombre_ayuda": "用于排行榜：最多 {n} 个字",
    "ronda.nombre_ejemplo": "吊车王",
    "ronda.enviar": "上传成绩",
    "ronda.enviado": "你排第 {n} 名！",
    "ronda.pendiente": "离线中：稍后自动上传",
    "ronda.sin_ranking": "使用了时间或速度辅助，本轮不计入排行榜",
    "ronda.otra": "再来一局",
    "ronda.siguiente_seccion": "前往「{seccion}」",

    "sin_vidas.titulo": "生命耗尽！",
    "sin_vidas.texto": "工程停在了第 {n} 关。",
    "sin_vidas.reintentar": "重新开始",
    "sin_vidas.practicar": "练习这一关",
    "sin_vidas.control": "从第 {n} 关继续",
    "sin_vidas.control_coste": "扣 {n} 分，本轮拿不到 3 星",
    "sin_vidas.consejo": "小贴士：开始前先看地图。",

    "ajustes.titulo": "设置",
    "ajustes.idioma": "语言",
    "ajustes.sonido": "声音",
    "ajustes.musica": "音乐",
    "ajustes.efectos": "音效",
    "ajustes.vibracion": "振动",
    "ajustes.silencio": "全部静音",
    "ajustes.porcentaje": "{n}%",
    "ajustes.accesibilidad": "无障碍",
    "ajustes.restablecer": "重置进度",
    "ajustes.restablecer_confirma": "确定清除全部进度？工地、星级和纪录都将归零，且无法恢复。",
    "ajustes.restablecer_si": "确定清除",
    "ajustes.restablecido": "进度已清除",

    "acc.contraste": "高对比度",
    "acc.movimiento": "减少动态效果",
    "acc.texto": "大字体",
    "acc.daltonismo": "色盲模式",
    "acc.plazo": "延长方块时限",
    "acc.plazo_1": "×1",
    "acc.plazo_15": "×1.5",
    "acc.plazo_2": "×2",
    "acc.plazo_inf": "无限制",
    "acc.plazo_aviso": "加时后，挑战可以解锁工地，但不计入排行榜。",
    "acc.velocidad": "游戏速度",
    "acc.velocidad_aviso": "低于 100% 时，挑战可以解锁工地，但不计入排行榜。",

    "ranking.titulo": "排行榜",
    "ranking.general": "总榜",
    "ranking.puesto": "名次",
    "ranking.jugador": "玩家",
    "ranking.puntos": "得分",
    "ranking.tiempo": "用时",
    "ranking.tu": "你",
    "ranking.cargando": "排行榜加载中…",
    "ranking.vacio": "还没有成绩，来拿第一吧！",
    "ranking.sin_conexion": "离线中：显示本机成绩",
    "ranking.actualizado": "{hace}更新",
    "ranking.local": "本机",
    "ranking.mundial": "全球",
    "ranking.pendiente": "等待上传",

    "tiempo.ahora": "刚刚",
    "tiempo.hace_s": "{n} 秒前",
    "tiempo.hace_min": "{n} 分钟前",
    "tiempo.hace_h": "{n} 小时前",
    "tiempo.hace_d": "{n} 天前",

    "forma.caja": "方块",
    "forma.tri": "楔块",
    "forma.tri2": "屋檐",
    "forma.tri3": "坡块",
    "forma.tri4": "挑檐",
    "forma.domo": "穹顶",
    "forma.arco": "拱门",
    "forma.punta": "尖锥",
    "forma.cuna": "托槽",

    "aviso.sin_guardado": "此浏览器无法存档：关闭后进度会丢失。",
    "aviso.sin_conexion": "网络已断开",
    "aviso.conectado": "网络已恢复",
    "aviso.bloqueado": "尚未解锁",
    "aviso.pista": "提示：−{n} 分",
    "aviso.solucion": "答案：−{n} 分",
    "aviso.sin_pistas": "提示已全部看完",
    "aviso.idioma": "语言：{idioma}",
    "aviso.girar": "请竖屏游玩",
    "aviso.vidas": "还剩 {n} 条命",
    "aviso.nombre": "请输入排行榜名字",
    "aviso.guardado": "进度已保存",
  };

  TEXTOS.ru = {
    "juego.titulo": "ARRIBA EL GANCHO",
    "juego.lema": "Одна кнопка. Один кран. Один проём.",
    "comun.volver": "Назад",
    "comun.cerrar": "Закрыть",
    "comun.aceptar": "ОК",
    "comun.cancelar": "Отмена",
    "comun.siguiente": "Далее",
    "comun.activado": "Вкл.",
    "comun.desactivado": "Выкл.",
    "comun.cargando": "Загрузка…",
    "comun.nuevo": "Новый рекорд!",

    "portada.jugar": "Играть",
    "portada.continuar": "Продолжить",
    "portada.continuar_detalle": "{seccion} · уровень {n}",
    "portada.secciones": "Этапы",
    "portada.ranking": "Рейтинг",
    "portada.ajustes": "Настройки",
    "portada.como": "Как играть",
    "portada.toca": "Коснитесь, чтобы начать",

    "secciones.titulo": "Выберите стройку",
    "seccion.muyfacil": "Очень лёгкий",
    "seccion.easy": "Лёгкий",
    "seccion.normal": "Обычный",
    "seccion.dificil": "Сложный",
    "seccion.leyenda": "Легенда",
    "seccion.muyfacil.lema": "Разминка для крана",
    "seccion.easy.lema": "Осваиваем крюк",
    "seccion.normal.lema": "Стройка растёт",
    "seccion.dificil.lema": "Без права на ошибку",
    "seccion.leyenda.lema": "Только для асов крана",
    "seccion.bloqueada": "Закрыта",
    "seccion.proximamente": "Скоро",
    "seccion.requisito": "Пройдите «{seccion}», чтобы открыть",
    "seccion.disponible": "Открыта",
    "seccion.completada": "Пройдена",
    "seccion.mejor": "Рекорд: {puntos}",
    "seccion.sin_marca": "Рекорда пока нет",
    "seccion.progreso": "{n} из {total} уровней",
    "seccion.vidas": { one: "{n} жизнь", few: "{n} жизни", many: "{n} жизней", other: "{n} жизни" },
    "seccion.multiplicador": "Очки ×{n}",
    "seccion.estrellas": "{n} из 3 звёзд",

    "niveles.titulo": "Уровни",
    "nivel.n": "Уровень {n}",
    "nivel.bloqueado": "Закрыт",
    "nivel.requisito": "Пройдите предыдущий уровень, чтобы открыть этот",
    "nivel.practicar": "Тренировка",
    "nivel.practica": "Тренировка",
    "nivel.practica_aviso": "Без очков и жизней. Подсказки и решение бесплатно.",
    "nivel.empezar_ronda": "Начать забег",
    "nivel.ronda_info": { one: "{total} уровней подряд, {n} жизнь", few: "{total} уровней подряд, {n} жизни", many: "{total} уровней подряд, {n} жизней", other: "{total} уровней подряд, {n} жизни" },
    "nivel.actual": "Вы здесь",
    "nivel.completado": "Пройден",
    "nivel.mejor_tiempo": "Лучшее время: {t}",

    "hud.lienzo": "Кран, висящие блоки и проём в здании",
    "hud.boton": "Кнопка крана: удерживайте — вверх, отпустите — вниз, коснитесь сбоку от блока — он сдвинется в ту сторону",
    "hud.vidas": { one: "{n} жизнь", few: "{n} жизни", many: "{n} жизней", other: "{n} жизни" },
    "hud.tiempo": "Время: {t}",
    "hud.restante": "Осталось {t}",
    "hud.nivel": "Уровень {n} из {total}",
    "hud.puntos": { one: "{n} очко", few: "{n} очка", many: "{n} очков", other: "{n} очка" },
    "hud.pausa": "Пауза",
    "hud.mirar_arriba": "Вверх",
    "hud.mirar_abajo": "Вниз",
    "hud.pistas": "Подсказок: {n}",
    "hud.practica": "Тренировка",

    "pausa.titulo": "Пауза",
    "pausa.continuar": "Продолжить",
    "pausa.reiniciar": "Заново",
    "pausa.reiniciar_confirma": "Начать уровень заново? Всё с нуля.",
    "pausa.pista": "Подсказка",
    "pausa.solucion": "Решение",
    "pausa.ajustes": "Настройки",
    "pausa.salir": "Выйти",
    "pausa.pista_coste": "Каждая подсказка: −{n} очков",
    "pausa.pista_gratis": "Эта подсказка бесплатна",
    "pausa.solucion_coste": "Решение: −{n} очков и без 3 звёзд",
    "pausa.reiniciar_coste": "В раунде перезапуск отнимает одну жизнь",
    "pausa.gratis": "На тренировке подсказки и решение бесплатны",
    "pausa.sin_solucion": "У этого уровня пока нет решения",
    "pausa.salir_confirma": "Выйти? Прогресс этого забега пропадёт.",

    "como.titulo": "Как играть",
    "como.mantener": "Удерживайте — подъём",
    "como.soltar": "Отпустите — спуск",
    "como.toque": "Коснитесь сбоку от блока — он сдвинется туда",
    "como.caras": "Блоки соединяются плоскими гранями",
    "como.figura": "Соберите фигуру и опустите её в проём",
    "como.mapa": "Осмотрите карту перед стартом",
    "como.plazo": "Цепляйте каждый блок, пока не вышло его время",
    "como.vidas": "Груз не влез — уровень начинается заново",
    "como.entendido": "Понятно!",

    "nivel_fin.ganado": "Точно в проём!",
    "nivel_fin.tiempo": "Время: {t}",
    "nivel_fin.siguiente": "Следующий уровень",
    "nivel_fin.repetir": "Повторить",
    "nivel_fin.perdido": "Не влезает!",
    "nivel_fin.forma": "Груз не входит в проём",
    "nivel_fin.plazo": "Время вышло!",
    "nivel_fin.vida_menos": "−1 жизнь",
    "nivel_fin.otra_vez": "Ещё раз",

    "ronda.titulo": "Стройка завершена!",
    "ronda.niveles": "Уровни",
    "ronda.vidas": "Осталось жизней",
    "ronda.tiempo": "Бонус за время",
    "ronda.tiempo_total": "Общее время",
    "ronda.pistas": "Подсказки",
    "ronda.soluciones": "Решения",
    "ronda.fallos": "Неудачи",
    "ronda.control": "Контрольные точки",
    "ronda.total": "Итого",
    "ronda.estrellas": "Звёзды",
    "ronda.record": "Новый рекорд!",
    "ronda.desbloqueada": "Открыта стройка «{seccion}»!",
    "ronda.nombre": "Ваше имя",
    "ronda.nombre_ayuda": "Для рейтинга: до {n} символов",
    "ronda.nombre_ejemplo": "КРАНОВЩИК",
    "ronda.enviar": "В рейтинг",
    "ronda.enviado": "Вы на {n}-м месте!",
    "ronda.pendiente": "Нет сети: отправим позже",
    "ronda.sin_ranking": "С помощью по времени или скорости забег не попадает в рейтинг",
    "ronda.otra": "Новый забег",
    "ronda.siguiente_seccion": "К этапу «{seccion}»",

    "sin_vidas.titulo": "Жизни кончились!",
    "sin_vidas.texto": "Стройка встала на уровне {n}.",
    "sin_vidas.reintentar": "Начать заново",
    "sin_vidas.practicar": "Потренировать уровень",
    "sin_vidas.control": "Продолжить с уровня {n}",
    "sin_vidas.control_coste": "Снимает {n} очков и лишает 3 звёзд",
    "sin_vidas.consejo": "Совет: осмотрите карту перед стартом.",

    "ajustes.titulo": "Настройки",
    "ajustes.idioma": "Язык",
    "ajustes.sonido": "Звук",
    "ajustes.musica": "Музыка",
    "ajustes.efectos": "Эффекты",
    "ajustes.vibracion": "Вибрация",
    "ajustes.silencio": "Выключить весь звук",
    "ajustes.porcentaje": "{n} %",
    "ajustes.accesibilidad": "Спец. возможности",
    "ajustes.restablecer": "Сбросить прогресс",
    "ajustes.restablecer_confirma": "Стереть весь прогресс? Этапы, звёзды и рекорды обнулятся. Отменить нельзя.",
    "ajustes.restablecer_si": "Да, стереть",
    "ajustes.restablecido": "Прогресс сброшен",

    "acc.contraste": "Высокий контраст",
    "acc.movimiento": "Меньше анимации",
    "acc.texto": "Крупный текст",
    "acc.daltonismo": "Режим для дальтоников",
    "acc.plazo": "Больше времени на блок",
    "acc.plazo_1": "×1",
    "acc.plazo_15": "×1,5",
    "acc.plazo_2": "×2",
    "acc.plazo_inf": "Без лимита",
    "acc.plazo_aviso": "С добавленным временем забеги открывают стройки, но не попадают в рейтинг.",
    "acc.velocidad": "Скорость игры",
    "acc.velocidad_aviso": "Ниже 100 % забеги открывают стройки, но не попадают в рейтинг.",

    "ranking.titulo": "Рейтинг",
    "ranking.general": "Общий",
    "ranking.puesto": "Место",
    "ranking.jugador": "Игрок",
    "ranking.puntos": "Очки",
    "ranking.tiempo": "Время",
    "ranking.tu": "Вы",
    "ranking.cargando": "Загрузка рейтинга…",
    "ranking.vacio": "Рекордов пока нет. Станьте первым!",
    "ranking.sin_conexion": "Нет сети: рекорды с этого устройства",
    "ranking.actualizado": "Обновлено {hace}",
    "ranking.local": "Это устройство",
    "ranking.mundial": "Мировой",
    "ranking.pendiente": "Ждёт отправки",

    "tiempo.ahora": "только что",
    "tiempo.hace_s": "{n} с назад",
    "tiempo.hace_min": "{n} мин назад",
    "tiempo.hace_h": "{n} ч назад",
    "tiempo.hace_d": { one: "{n} день назад", few: "{n} дня назад", many: "{n} дней назад", other: "{n} дня назад" },

    "forma.caja": "Блок",
    "forma.tri": "Клин",
    "forma.tri2": "Козырёк",
    "forma.tri3": "Скат",
    "forma.tri4": "Навес",
    "forma.domo": "Купол",
    "forma.arco": "Арка",
    "forma.punta": "Шип",
    "forma.cuna": "Ложе",

    "aviso.sin_guardado": "Браузер не сохраняет данные: прогресс пропадёт после закрытия.",
    "aviso.sin_conexion": "Нет сети",
    "aviso.conectado": "Сеть снова есть",
    "aviso.bloqueado": "Пока закрыто",
    "aviso.pista": "Подсказка: −{n} очков",
    "aviso.solucion": "Решение: −{n} очков",
    "aviso.sin_pistas": "Подсказки закончились",
    "aviso.idioma": "Язык: {idioma}",
    "aviso.girar": "Поверните телефон вертикально",
    "aviso.vidas": { one: "Осталась {n} жизнь!", few: "Осталось {n} жизни", many: "Осталось {n} жизней", other: "Осталось {n} жизни" },
    "aviso.nombre": "Введите имя для рейтинга",
    "aviso.guardado": "Прогресс сохранён",
  };

  TEXTOS.hi = {
    "juego.titulo": "ARRIBA EL GANCHO",
    "juego.lema": "एक बटन, एक क्रेन और भरने को एक खाली जगह।",
    "comun.volver": "वापस",
    "comun.cerrar": "बंद करें",
    "comun.aceptar": "ठीक है",
    "comun.cancelar": "रद्द करें",
    "comun.siguiente": "आगे",
    "comun.activado": "चालू",
    "comun.desactivado": "बंद",
    "comun.cargando": "लोड हो रहा है…",
    "comun.nuevo": "नया!",

    "portada.jugar": "खेलें",
    "portada.continuar": "जारी रखें",
    "portada.continuar_detalle": "{seccion} · लेवल {n}",
    "portada.secciones": "स्टेज",
    "portada.ranking": "लीडरबोर्ड",
    "portada.ajustes": "सेटिंग्स",
    "portada.como": "कैसे खेलें",
    "portada.toca": "शुरू करने के लिए टैप करें",

    "secciones.titulo": "साइट चुनें",
    "seccion.muyfacil": "बहुत आसान",
    "seccion.easy": "आसान",
    "seccion.normal": "सामान्य",
    "seccion.dificil": "कठिन",
    "seccion.leyenda": "दिग्गज",
    "seccion.muyfacil.lema": "क्रेन का वार्म-अप",
    "seccion.easy.lema": "पहली पकड़",
    "seccion.normal.lema": "काम ज़ोरों पर",
    "seccion.dificil.lema": "गलती की गुंजाइश नहीं",
    "seccion.leyenda.lema": "सिर्फ़ क्रेन के उस्तादों के लिए",
    "seccion.bloqueada": "लॉक",
    "seccion.proximamente": "जल्द आ रहा है",
    "seccion.requisito": "खोलने के लिए “{seccion}” पूरा करें",
    "seccion.disponible": "खुला",
    "seccion.completada": "पूरा",
    "seccion.mejor": "रिकॉर्ड: {puntos}",
    "seccion.sin_marca": "अभी कोई रिकॉर्ड नहीं",
    "seccion.progreso": "{total} में से {n} लेवल",
    "seccion.vidas": { one: "{n} जान", other: "{n} जानें" },
    "seccion.multiplicador": "अंक ×{n}",
    "seccion.estrellas": { one: "3 में से {n} सितारा", other: "3 में से {n} सितारे" },

    "niveles.titulo": "लेवल",
    "nivel.n": "लेवल {n}",
    "nivel.bloqueado": "लॉक",
    "nivel.requisito": "इसे खोलने के लिए पिछला लेवल पार करें",
    "nivel.practicar": "अभ्यास",
    "nivel.practica": "अभ्यास",
    "nivel.practica_aviso": "न अंक, न जान। संकेत और हल मुफ़्त।",
    "nivel.empezar_ronda": "राउंड शुरू करें",
    "nivel.ronda_info": { one: "लगातार {total} लेवल, {n} जान के साथ", other: "लगातार {total} लेवल, {n} जानों के साथ" },
    "nivel.actual": "आप यहाँ हैं",
    "nivel.completado": "पूरा",
    "nivel.mejor_tiempo": "सबसे तेज़: {t}",

    "hud.lienzo": "क्रेन, लटकते ब्लॉक और इमारत की खाली जगह",
    "hud.boton": "क्रेन बटन: ऊपर के लिए दबाए रखें, नीचे के लिए छोड़ें, ब्लॉक के जिस ओर टैप करें वह उसी ओर जाता है",
    "hud.vidas": { one: "{n} जान", other: "{n} जानें" },
    "hud.tiempo": "समय: {t}",
    "hud.restante": "{t} बाकी",
    "hud.nivel": "लेवल {n} / {total}",
    "hud.puntos": "{n} अंक",
    "hud.pausa": "रोकें",
    "hud.mirar_arriba": "ऊपर देखें",
    "hud.mirar_abajo": "नीचे देखें",
    "hud.pistas": "इस्तेमाल किए संकेत: {n}",
    "hud.practica": "अभ्यास मोड",

    "pausa.titulo": "रुका हुआ",
    "pausa.continuar": "जारी रखें",
    "pausa.reiniciar": "फिर से शुरू",
    "pausa.reiniciar_confirma": "स्तर फिर से शुरू करें? शुरुआत से खेलेंगे।",
    "pausa.pista": "संकेत",
    "pausa.solucion": "हल",
    "pausa.ajustes": "सेटिंग्स",
    "pausa.salir": "बाहर निकलें",
    "pausa.pista_coste": "हर संकेत पर {n} अंक कटेंगे",
    "pausa.pista_gratis": "यह संकेत मुफ़्त है",
    "pausa.solucion_coste": "हल देखने पर {n} अंक कटेंगे और 3 सितारे नहीं मिलेंगे",
    "pausa.reiniciar_coste": "राउंड में दोबारा शुरू करने पर एक जान जाती है",
    "pausa.gratis": "अभ्यास में संकेत और हल मुफ़्त हैं",
    "pausa.sin_solucion": "इस लेवल का हल अभी नहीं है",
    "pausa.salir_confirma": "बाहर निकलें? इस राउंड की प्रगति चली जाएगी।",

    "como.titulo": "कैसे खेलें",
    "como.mantener": "ऊपर जाने के लिए दबाए रखें",
    "como.soltar": "नीचे आने के लिए छोड़ें",
    "como.toque": "ब्लॉक के एक ओर टैप करें: वह उसी ओर जाता है",
    "como.caras": "ब्लॉक अपनी सपाट सतहों से जुड़ते हैं",
    "como.figura": "आकृति बनाएँ और खाली जगह में उतारें",
    "como.mapa": "शुरू करने से पहले नक्शा देखें",
    "como.plazo": "हर ब्लॉक को उसका समय खत्म होने से पहले पकड़ें",
    "como.vidas": "भार न समाए तो लेवल फिर से शुरू होता है",
    "como.entendido": "ठीक है!",

    "nivel_fin.ganado": "एकदम फिट!",
    "nivel_fin.tiempo": "समय: {t}",
    "nivel_fin.siguiente": "अगला लेवल",
    "nivel_fin.repetir": "फिर खेलें",
    "nivel_fin.perdido": "फिट नहीं हुआ!",
    "nivel_fin.forma": "भार खाली जगह में नहीं समाया",
    "nivel_fin.plazo": "समय समाप्त!",
    "nivel_fin.vida_menos": "−1 जान",
    "nivel_fin.otra_vez": "फिर कोशिश करें",

    "ronda.titulo": "निर्माण पूरा!",
    "ronda.niveles": "लेवल",
    "ronda.vidas": "बची जानें",
    "ronda.tiempo": "समय बोनस",
    "ronda.tiempo_total": "कुल समय",
    "ronda.pistas": "संकेत",
    "ronda.soluciones": "हल",
    "ronda.fallos": "असफल प्रयास",
    "ronda.control": "चेकपॉइंट",
    "ronda.total": "कुल",
    "ronda.estrellas": "सितारे",
    "ronda.record": "नया रिकॉर्ड!",
    "ronda.desbloqueada": "“{seccion}” खुल गया!",
    "ronda.nombre": "आपका नाम",
    "ronda.nombre_ayuda": "लीडरबोर्ड के लिए: अधिकतम {n} अक्षर",
    "ronda.nombre_ejemplo": "क्रेनवाला",
    "ronda.enviar": "लीडरबोर्ड पर भेजें",
    "ronda.enviado": "आपका स्थान: {n}",
    "ronda.pendiente": "ऑफ़लाइन: बाद में भेजा जाएगा",
    "ronda.sin_ranking": "समय या गति की मदद के साथ यह राउंड लीडरबोर्ड में नहीं जाता",
    "ronda.otra": "एक और राउंड",
    "ronda.siguiente_seccion": "“{seccion}” पर चलें",

    "sin_vidas.titulo": "जानें खत्म!",
    "sin_vidas.texto": "निर्माण लेवल {n} पर रुक गया।",
    "sin_vidas.reintentar": "फिर से शुरू करें",
    "sin_vidas.practicar": "इस लेवल का अभ्यास करें",
    "sin_vidas.control": "लेवल {n} से जारी रखें",
    "sin_vidas.control_coste": "{n} अंक कटेंगे और 3 सितारे नहीं मिलेंगे",
    "sin_vidas.consejo": "सुझाव: शुरू करने से पहले नक्शा देखें।",

    "ajustes.titulo": "सेटिंग्स",
    "ajustes.idioma": "भाषा",
    "ajustes.sonido": "ध्वनि",
    "ajustes.musica": "संगीत",
    "ajustes.efectos": "इफ़ेक्ट्स",
    "ajustes.vibracion": "कंपन",
    "ajustes.silencio": "सब म्यूट करें",
    "ajustes.porcentaje": "{n}%",
    "ajustes.accesibilidad": "सुगम्यता",
    "ajustes.restablecer": "प्रगति रीसेट करें",
    "ajustes.restablecer_confirma": "सारी प्रगति मिटाएँ? स्टेज, सितारे और रिकॉर्ड शून्य हो जाएँगे। यह वापस नहीं होगा।",
    "ajustes.restablecer_si": "हाँ, मिटाएँ",
    "ajustes.restablecido": "प्रगति मिटा दी गई",

    "acc.contraste": "हाई कॉन्ट्रास्ट",
    "acc.movimiento": "कम एनिमेशन",
    "acc.texto": "बड़ा टेक्स्ट",
    "acc.daltonismo": "कलर-ब्लाइंड मोड",
    "acc.plazo": "हर ब्लॉक के लिए ज़्यादा समय",
    "acc.plazo_1": "×1",
    "acc.plazo_15": "×1.5",
    "acc.plazo_2": "×2",
    "acc.plazo_inf": "कोई सीमा नहीं",
    "acc.plazo_aviso": "अतिरिक्त समय के साथ राउंड साइट खोलते हैं, पर लीडरबोर्ड में नहीं जाते।",
    "acc.velocidad": "खेल की गति",
    "acc.velocidad_aviso": "100% से कम पर राउंड साइट खोलते हैं, पर लीडरबोर्ड में नहीं जाते।",

    "ranking.titulo": "लीडरबोर्ड",
    "ranking.general": "कुल",
    "ranking.puesto": "स्थान",
    "ranking.jugador": "खिलाड़ी",
    "ranking.puntos": "अंक",
    "ranking.tiempo": "समय",
    "ranking.tu": "आप",
    "ranking.cargando": "लीडरबोर्ड लोड हो रहा है…",
    "ranking.vacio": "पहला स्कोर आपका हो!",
    "ranking.sin_conexion": "ऑफ़लाइन: इस डिवाइस के स्कोर",
    "ranking.actualizado": "{hace} अपडेट हुआ",
    "ranking.local": "यह डिवाइस",
    "ranking.mundial": "दुनिया भर",
    "ranking.pendiente": "भेजना बाकी",

    "tiempo.ahora": "अभी-अभी",
    "tiempo.hace_s": "{n} सेकंड पहले",
    "tiempo.hace_min": "{n} मिनट पहले",
    "tiempo.hace_h": "{n} घंटे पहले",
    "tiempo.hace_d": "{n} दिन पहले",

    "forma.caja": "डिब्बा",
    "forma.tri": "कोना",
    "forma.tri2": "छज्जा",
    "forma.tri3": "ढलान",
    "forma.tri4": "छतरी",
    "forma.domo": "गुंबद",
    "forma.arco": "मेहराब",
    "forma.punta": "नोक",
    "forma.cuna": "पालना",

    "aviso.sin_guardado": "यह ब्राउज़र सेव नहीं करता: बंद करने पर प्रगति चली जाएगी।",
    "aviso.sin_conexion": "ऑफ़लाइन",
    "aviso.conectado": "फिर से ऑनलाइन",
    "aviso.bloqueado": "अभी लॉक है",
    "aviso.pista": "संकेत: −{n} अंक",
    "aviso.solucion": "हल: −{n} अंक",
    "aviso.sin_pistas": "सारे संकेत देख लिए",
    "aviso.idioma": "भाषा: {idioma}",
    "aviso.girar": "फ़ोन सीधा करें: खेल वर्टिकल है",
    "aviso.vidas": { one: "बस {n} जान बची!", other: "{n} जानें बचीं" },
    "aviso.nombre": "लीडरबोर्ड के लिए नाम लिखें",
    "aviso.guardado": "प्रगति सेव हो गई",
  };

  // ---------- fuentes por escritura ----------
  // Bungee (rótulo en mayúsculas anchas) solo tiene latín: el ruso usa Rubik muy gruesa para el título.
  const GF = "https://fonts.googleapis.com/css2?";
  const FUENTES = {
    latin: {
      titulo: '"Bungee", "Rubik", system-ui, sans-serif', texto: '"Rubik", system-ui, -apple-system, "Segoe UI", sans-serif',
      pesoTitulo: 400, pesoTexto: 500, interlineado: 1.25, mayusculas: true,
      familias: ["Bungee", "Rubik:wght@400;500;700;900"],
    },
    cirilico: {
      titulo: '"Rubik", system-ui, sans-serif', texto: '"Rubik", system-ui, -apple-system, "Segoe UI", sans-serif',
      pesoTitulo: 900, pesoTexto: 500, interlineado: 1.25, mayusculas: true,
      familias: ["Rubik:wght@400;500;700;900"],
    },
    han: {
      titulo: '"ZCOOL QingKe HuangYou", "Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      texto: '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      pesoTitulo: 400, pesoTexto: 500, interlineado: 1.45, mayusculas: false,
      familias: ["ZCOOL QingKe HuangYou", "Noto Sans SC:wght@400;500;700;900"],
    },
    devanagari: { // deja aire arriba y abajo para las matras
      titulo: '"Baloo 2", "Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", sans-serif',
      texto: '"Baloo 2", "Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", sans-serif',
      pesoTitulo: 800, pesoTexto: 500, interlineado: 1.5, mayusculas: false,
      familias: ["Baloo 2:wght@400;500;600;700;800"],
    },
  };

  // ---------- estado ----------
  const oyentes = new Set();
  let idioma = "es";

  function leerPreferencia() {
    try { const v = raiz.localStorage && raiz.localStorage.getItem(CLAVE); return v && TEXTOS[v] ? v : null; } catch (e) { return null; }
  }
  function guardarPreferencia(v) {
    try { if (!raiz.localStorage) return; if (v) raiz.localStorage.setItem(CLAVE, v); else raiz.localStorage.removeItem(CLAVE); } catch (e) { /* almacenamiento bloqueado: se queda en memoria */ }
  }

  // el mejor idioma para una lista de etiquetas BCP 47 (navigator.languages): la primera que encaje, por su lengua base
  function detectar(lista) {
    const etiquetas = (Array.isArray(lista) ? lista : [lista]).filter((x) => typeof x === "string" && x);
    for (const et of etiquetas) {
      const base = et.toLowerCase().split(/[-_]/)[0];
      if (TEXTOS[base]) return base;
    }
    return "en"; // ninguna encaja: inglés, la lengua puente más probable
  }
  function idiomasNavegador() {
    const nav = raiz.navigator || {};
    if (Array.isArray(nav.languages) && nav.languages.length) return nav.languages;
    return nav.language ? [nav.language] : [];
  }

  // ---------- formatos ----------
  const reglas = {};
  function regla(loc) {
    if (!(loc in reglas)) { try { reglas[loc] = new Intl.PluralRules(loc); } catch (e) { reglas[loc] = null; } }
    return reglas[loc];
  }
  function categoria(n, id = idioma) {
    const r = regla(LOCALE[id] || id);
    if (r) return r.select(n);
    return n === 1 ? "one" : "other";
  }
  function formaPlural(valor, n, id) {
    if (typeof valor === "string") return valor;
    if (!valor || typeof valor !== "object") return "";
    if (n === 0 && valor.zero != null) return valor.zero;
    const cat = typeof n === "number" && isFinite(n) ? categoria(n, id) : "other";
    return valor[cat] != null ? valor[cat] : valor.other != null ? valor.other : Object.values(valor)[0];
  }

  const formatos = {};
  function formatoNumero(id, opciones) {
    const k = id + JSON.stringify(opciones || {});
    if (!(k in formatos)) { try { formatos[k] = new Intl.NumberFormat(LOCALE[id] || id, opciones); } catch (e) { formatos[k] = null; } }
    return formatos[k];
  }
  function numero(n, opciones) {
    if (typeof n !== "number" || !isFinite(n)) return String(n);
    const f = formatoNumero(idioma, opciones);
    return f ? f.format(n) : String(n);
  }

  // tiempo de juego: m:ss (o h:mm:ss) con décimas opcionales y el separador decimal del idioma
  function tiempo(ms, { decimas = true } = {}) {
    if (typeof ms !== "number" || !isFinite(ms) || ms < 0) ms = 0;
    const totalD = Math.floor(ms / 100); // décimas enteras: nunca redondea hacia arriba (9,96 s sigue siendo 0:09,9)
    const d = totalD % 10, s = Math.floor(totalD / 10) % 60, m = Math.floor(totalD / 600) % 60, h = Math.floor(totalD / 36000);
    const dos = (x) => String(x).padStart(2, "0");
    let txt = h ? `${h}:${dos(m)}:${dos(s)}` : `${m}:${dos(s)}`;
    if (decimas) txt += separadorDecimal() + d;
    return txt;
  }
  function separadorDecimal() {
    const f = formatoNumero(idioma, { minimumFractionDigits: 1 });
    if (f && f.formatToParts) { const p = f.formatToParts(1.5).find((x) => x.type === "decimal"); if (p) return p.value; }
    return ".";
  }
  // «hace…»: cuánto pasó desde una marca (en ms transcurridos)
  function hace(msTranscurridos) {
    const s = Math.max(0, Math.floor((msTranscurridos || 0) / 1000));
    if (s < 10) return t("tiempo.ahora");
    if (s < 60) return t("tiempo.hace_s", { n: s });
    if (s < 3600) return t("tiempo.hace_min", { n: Math.floor(s / 60) });
    if (s < 86400) return t("tiempo.hace_h", { n: Math.floor(s / 3600) });
    return t("tiempo.hace_d", { n: Math.floor(s / 86400) });
  }

  // ---------- t() ----------
  function t(clave, datos) {
    const tabla = TEXTOS[idioma] || TEXTOS.es;
    let valor = tabla[clave];
    let id = idioma;
    if (valor == null) { valor = TEXTOS.es[clave]; id = "es"; } // red de seguridad: nunca un hueco en la interfaz
    if (valor == null) return clave;
    datos = datos || {};
    const cuenta = typeof datos.cuenta === "number" ? datos.cuenta : datos.n;
    let texto = formaPlural(valor, cuenta, id);
    return texto.replace(/\{(\w+)\}/g, (todo, k) => {
      if (!(k in datos)) return todo;
      let v = datos[k];
      if (k === "seccion" && typeof v === "string" && tabla["seccion." + v] != null) v = tabla["seccion." + v];
      return typeof v === "number" ? numero(v) : String(v);
    });
  }

  // ---------- idioma y documento ----------
  function fuentes(id = idioma) {
    const f = FUENTES[ESCRITURA[id] || "latin"];
    const url = GF + f.familias.map((x) => "family=" + x.replace(/ /g, "+")).join("&") + "&display=swap";
    return { ...f, familias: f.familias.map((x) => x.split(":")[0]), escritura: ESCRITURA[id] || "latin", url };
  }

  function aplicar() {
    const doc = raiz.document;
    if (!doc || !doc.documentElement) return;
    const html = doc.documentElement, f = fuentes();
    html.lang = LOCALE[idioma];
    html.setAttribute("data-idioma", idioma);
    html.setAttribute("data-escritura", f.escritura);
    if (html.style && html.style.setProperty) {
      html.style.setProperty("--f-titulo", f.titulo);
      html.style.setProperty("--f-texto", f.texto);
      html.style.setProperty("--f-titulo-peso", String(f.pesoTitulo));
      html.style.setProperty("--f-texto-peso", String(f.pesoTexto));
      html.style.setProperty("--f-interlineado", String(f.interlineado));
      html.style.setProperty("--f-mayusculas", f.mayusculas ? "uppercase" : "none");
    }
  }

  // carga la hoja de Google Fonts del idioma (una sola vez por URL); la interfaz decide si la llama
  function cargarFuentes(id = idioma) {
    const doc = raiz.document;
    if (!doc || !doc.head || !doc.createElement) return null;
    const url = fuentes(id).url;
    const ya = doc.querySelector && doc.querySelector(`link[data-i18n-fuentes="${url}"]`);
    if (ya) return ya;
    const l = doc.createElement("link");
    l.rel = "stylesheet"; l.href = url; l.setAttribute("data-i18n-fuentes", url);
    doc.head.appendChild(l);
    return l;
  }

  // rellena los textos marcados en el HTML: data-i18n (texto), data-i18n-aria, data-i18n-title, data-i18n-ph (placeholder)
  function traducir(desde) {
    const doc = raiz.document;
    desde = desde || doc;
    if (!desde || !desde.querySelectorAll) return 0;
    let n = 0;
    const datosDe = (el) => { try { return JSON.parse(el.getAttribute("data-i18n-datos") || "null") || {}; } catch (e) { return {}; } };
    const pares = [["data-i18n", (el, v) => { el.textContent = v; }], ["data-i18n-aria", (el, v) => el.setAttribute("aria-label", v)],
      ["data-i18n-title", (el, v) => el.setAttribute("title", v)], ["data-i18n-ph", (el, v) => el.setAttribute("placeholder", v)]];
    for (const [attr, poner] of pares) {
      desde.querySelectorAll(`[${attr}]`).forEach((el) => { poner(el, t(el.getAttribute(attr), datosDe(el))); n++; });
    }
    return n;
  }

  function avisar() { for (const fn of [...oyentes]) { try { fn(idioma); } catch (e) { console.error(e); } } }

  function poner(id, { guardar = true } = {}) {
    if (!TEXTOS[id]) return false;
    const cambia = id !== idioma;
    idioma = id;
    if (guardar) guardarPreferencia(id);
    aplicar();
    if (cambia) avisar();
    return true;
  }
  // vuelve al idioma del navegador y olvida la preferencia
  function auto() { guardarPreferencia(null); return poner(detectar(idiomasNavegador()), { guardar: false }); }

  function on(fn) { if (typeof fn !== "function") return () => {}; oyentes.add(fn); return () => oyentes.delete(fn); }

  // ---------- revisión de claves ----------
  function claves() { return Object.keys(TEXTOS.es); }
  function huecos(valor) {
    const formas = typeof valor === "string" ? [valor] : Object.values(valor || {});
    const s = new Set();
    for (const f of formas) for (const m of String(f).matchAll(/\{(\w+)\}/g)) s.add(m[1]);
    return [...s].sort().join(",");
  }
  function revisar() {
    const problemas = [];
    const base = TEXTOS.es;
    for (const { id } of IDIOMAS) {
      const tabla = TEXTOS[id];
      if (!tabla) { problemas.push(`${id}: no hay textos`); continue; }
      let cats = null;
      const r = regla(LOCALE[id]);
      if (r && r.resolvedOptions) cats = r.resolvedOptions().pluralCategories;
      for (const k of Object.keys(base)) {
        const v = tabla[k];
        if (v == null) { problemas.push(`${id}: falta «${k}»`); continue; }
        const formas = typeof v === "string" ? [v] : Object.values(v);
        if (!formas.length || formas.some((f) => typeof f !== "string" || !f.trim())) problemas.push(`${id}: «${k}» vacío`);
        if (huecos(v) !== huecos(base[k])) problemas.push(`${id}: «${k}» tiene huecos {${huecos(v)}} y el español {${huecos(base[k])}}`);
        if (typeof v === "object") {
          if (v.other == null) problemas.push(`${id}: «${k}» sin forma «other»`);
          // las formas enteras que pide el idioma (los plurales de fracciones no aplican: los contadores son enteros)
          const enteras = cats ? cats.filter((c) => [0, 1, 2, 3, 5, 11, 21, 22, 25, 101].some((n) => categoria(n, id) === c)) : [];
          for (const c of enteras) if (v[c] == null) problemas.push(`${id}: «${k}» sin la forma «${c}»`);
        }
      }
      for (const k of Object.keys(tabla)) if (!(k in base)) problemas.push(`${id}: sobra «${k}»`);
    }
    return problemas;
  }

  // ---------- arranque: preferencia guardada o idioma del navegador ----------
  idioma = leerPreferencia() || detectar(idiomasNavegador());
  aplicar();

  raiz.I18N = {
    IDIOMAS, LOCALE, TEXTOS,
    get idioma() { return idioma; },
    get locale() { return LOCALE[idioma]; },
    get preferido() { return leerPreferencia(); },
    t, poner, auto, on, detectar, numero, tiempo, hace, fuentes, aplicar, cargarFuentes, traducir, claves, revisar,
    plural: (n) => categoria(n),
    forma: (id) => t("forma." + (id || "caja")),
    seccion: (id) => t("seccion." + id),
  };
})(typeof window !== "undefined" ? window : globalThis);
