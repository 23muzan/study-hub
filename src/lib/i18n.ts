export type Lang = "es" | "en" | "fr";

export interface Translations {
  // Navbar
  navInicio: string;
  navPanel: string;
  navRepaso: string;
  navCerrarSesion: string;
  navIniciarSesion: string;
  // Hero / Home
  heroGratis: string;
  heroTitulo: string;
  heroSubtitulo: string;
  heroLinkPanel: string;
  heroLinkRepaso: string;
  tabGenerar: string;
  tabExamen: string;
  tabResumen: string;
  tabFlashcards: string;
  // Multimodal upload
  uploadTitulo: string;
  uploadDescripcion: string;
  uploadPlaceholder: string;
  uploadAsignatura: string;
  uploadBtn: string;
  uploadBtnGenerando: string;
  // Exam mode
  examTitulo: string;
  examDesc: string;
  examPreguntas: string;
  examRitmo: string;
  examReglas: string;
  examPenalizacion: string;
  examNota: string;
  examBtnIniciar: string;
  examTiempoRestante: string;
  examPregunta: string;
  examAtajos: string;
  examSiguiente: string;
  examFinalizar: string;
  examTerminar: string;
  examExamenFinalizado: string;
  examRepasoRespuestas: string;
  examTu: string;
  examCorrecta: string;
  examNuevoExamen: string;
  examRepetirMiniTest: string;
  // Dashboard
  dashboardTitulo: string;
  dashboardSubtitulo: string;
  dashboardNotaMedia: string;
  dashboardTotalTests: string;
  dashboardPreguntasDominadas: string;
  dashboardProgresoAsignatura: string;
  dashboardTestsRecientes: string;
  dashboardSinTests: string;
  dashboardActualizar: string;
  dashboardEliminar: string;
  // Review failures
  reviewTitulo: string;
  reviewSubtitulo: string;
  reviewMiniTestTitulo: string;
  reviewMiniTestSub: string;
  reviewSinPendientes: string;
  reviewGenerarNuevo: string;
  reviewHacerMiniTest: string;
  reviewOtroRepaso: string;
  reviewDominada: string;
  reviewFallada: string;
  reviewMarcarDominada: string;
  reviewEliminar: string;
  reviewPreguntaActual: string;
  reviewSiguientePregunta: string;
  reviewYaDominada: string;
  // Auth
  authIniciarSesion: string;
  authCrearCuenta: string;
  authAcceder: string;
  authRegisCrear: string;
  authAccesoDesc: string;
  authRegisCrearDesc: string;
  authNombre: string;
  authCorreo: string;
  authContrasena: string;
  authBtnIngresar: string;
  authBtnCrear: string;
  authBtnEntrando: string;
  authBtnCreando: string;
  authOContinuar: string;
  authConGoogle: string;
  authNoCuenta: string;
  authYaCuenta: string;
  authRegístrate: string;
  authIniciaSesion: string;
  authSupabaseNoConfig: string;
  // Footer
  footerDesc: string;
  footerCafe: string;
  // Common
  commonGuardando: string;
  commonResultadoGuardado: string;
  commonNoSePudoGuardar: string;
  commonError: string;
  commonReintentar: string;
  commonCargando: string;
  // PDF
  pdfTitulo: string;
  pdfDesc: string;
  pdfVistaPrevia: string;
  pdfNotaFinal: string;
  pdfImprimir: string;
  pdfHojaPreparada: string;
  // Executive summary
  summaryTitulo: string;
  summaryDesc: string;
  summaryPuntosClave: string;
  summaryGenerar: string;
  summaryGenerando: string;
  summaryImprimir: string;
  summaryRelacionado: string;
  summaryComplementa: string;
  summaryVacío: string;
  summaryListo: string;
  // Flashcards
  flashcardsTitulo: string;
  flashcardsDesc: string;
  flashcardsDominada: string;
  flashcardsRepasar: string;
  flashcardsVoltear: string;
  flashcardsRacha: string;
  flashcardsDominio: string;
  flashcardsDelante: string;
  flashcardsTocar: string;
  flashcardsDesliza: string;
  flashcardsRespuesta: string;
  flashcardsAnterior: string;
  flashcardsSiguiente: string;
  // Errors
  errNoSesion: string;
  errGenerarTest: string;
  errGenerarResumen: string;
  errIA: string;
  errSinConexion: string;
  errGuardarHistorial: string;
  errEliminarTest: string;
  errEliminarPregunta: string;
}

export const translations: Record<Lang, Translations> = {
  es: {
    // Navbar
    navInicio: "Inicio",
    navPanel: "Panel",
    navRepaso: "Repaso de fallos",
    navCerrarSesion: "Cerrar sesión",
    navIniciarSesion: "Iniciar sesión",
    // Hero
    heroGratis: "Gratis · 0 €",
    heroTitulo: "StudyHub Pro",
    heroSubtitulo: "Genera tests, flashcards y resúmenes con IA. Sube apuntes, fotos de la pizarra o pega texto. Diseñado para estudiantes del sistema educativo español.",
    heroLinkPanel: "Panel",
    heroLinkRepaso: "Repaso",
    tabGenerar: "Generar",
    tabExamen: "Examen",
    tabResumen: "Resumen",
    tabFlashcards: "Flashcards",
    // Multimodal upload
    uploadTitulo: "Entrada multimodal",
    uploadDescripcion: "Pega texto, sube una foto de apuntes/pizarra o un PDF. Se envía directamente a Gemini.",
    uploadPlaceholder: "Pega aquí el tema, apuntes de clase o transcripción…",
    uploadAsignatura: "Asignatura",
    uploadBtn: "Generar examen con IA",
    uploadBtnGenerando: "Generando con IA…",
    // Exam mode
    examTitulo: "Modo Examen",
    examDesc: "Simula un examen real del sistema español con cronómetro y puntuación sobre 10.",
    examPreguntas: "Preguntas",
    examRitmo: "Ritmo del examen",
    examReglas: "Reglas",
    examPenalizacion: "Penalización tipo examen (3 fallos restan 1 acierto)",
    examNota: "Nota calculada sobre 10. Cada 3 respuestas incorrectas restan 1 acierto.",
    examBtnIniciar: "Iniciar examen",
    examTiempoRestante: "s estimados",
    examPregunta: "Pregunta",
    examAtajos: "Atajos: pulsa 1-4 para responder",
    examSiguiente: "Siguiente pregunta",
    examFinalizar: "Finalizar examen",
    examTerminar: "Terminar",
    examExamenFinalizado: "Examen finalizado",
    examRepasoRespuestas: "Repaso de respuestas",
    examTu: "Tu:",
    examCorrecta: "Correcta:",
    examNuevoExamen: "Nuevo examen",
    examRepetirMiniTest: "Repetir mini-test",
    // Dashboard
    dashboardTitulo: "Panel de estudio",
    dashboardSubtitulo: "Tu progreso por asignatura y notas recientes.",
    dashboardNotaMedia: "Nota media global",
    dashboardTotalTests: "Total de tests",
    dashboardPreguntasDominadas: "Preguntas dominadas",
    dashboardProgresoAsignatura: "Progreso por asignatura",
    dashboardTestsRecientes: "Tests recientes",
    dashboardSinTests: "Aún no hay tests realizados. Genera tu primer test desde el inicio.",
    dashboardActualizar: "Actualizar",
    dashboardEliminar: "Eliminar test",
    // Review failures
    reviewTitulo: "Repaso de fallos",
    reviewSubtitulo: "Repasa solo las preguntas que fallaste para afianzar el conocimiento.",
    reviewMiniTestTitulo: "Mini-test de fallos",
    reviewMiniTestSub: "Practica seguidas las {count} preguntas que fallaste, en formato examen.",
    reviewSinPendientes: "No tienes preguntas pendientes de repaso. ¡Bien hecho!",
    reviewGenerarNuevo: "Generar un nuevo test",
    reviewHacerMiniTest: "Hacer mini-test con mis fallos",
    reviewOtroRepaso: "Otro repaso",
    reviewDominada: "Dominada",
    reviewFallada: "Fallada",
    reviewMarcarDominada: "Marcar como dominada",
    reviewEliminar: "Eliminar",
    reviewPreguntaActual: "Pregunta actual",
    reviewSiguientePregunta: "Siguiente pregunta fallada",
    reviewYaDominada: "Ya dominada, no repetir",
    // Auth
    authIniciarSesion: "Iniciar sesión",
    authCrearCuenta: "Crear cuenta",
    authAcceder: "Accede para guardar tus tests y repasar tus fallos.",
    authAccesoDesc: "Accede para guardar tus tests y repasar tus fallos.",
    authRegisCrear: "Regístrate",
    authRegisCrearDesc: "Regístrate y empieza a estudiar al instante.",
    authNombre: "Nombre completo",
    authCorreo: "Correo electrónico",
    authContrasena: "Contraseña",
    authBtnIngresar: "Ingresar",
    authBtnCrear: "Crear cuenta",
    authBtnEntrando: "Entrando…",
    authBtnCreando: "Creando cuenta…",
    authOContinuar: "O continúa con",
    authConGoogle: "Google",
    authNoCuenta: "¿No tienes cuenta?",
    authYaCuenta: "¿Ya tienes cuenta?",
    authRegístrate: "Regístrate",
    authIniciaSesion: "Inicia sesión",
    authSupabaseNoConfig: "Supabase no está configurado. Añade NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en las variables de entorno.",
    // Footer
    footerDesc: "StudyHub · Estudio inteligente para el sistema educativo español",
    footerCafe: "¿Te ayuda a aprobar? Invítame a un café ☕",
    // Common
    commonGuardando: "Guardando resultado en tu perfil…",
    commonResultadoGuardado: "Resultado guardado",
    commonNoSePudoGuardar: "No se pudo guardar",
    commonError: "Error",
    commonReintentar: "Reintentar",
    commonCargando: "Cargando…",
    // PDF
    pdfTitulo: "Exportar a PDF / Imprimir",
    pdfDesc: "Genera una hoja de examen limpia con las preguntas y el solucionario.",
    pdfVistaPrevia: "Vista previa de la hoja de examen",
    pdfNotaFinal: "Nota final",
    pdfImprimir: "Imprimir / Guardar PDF",
    pdfHojaPreparada: "Hoja preparada",
    // Executive summary
    summaryTitulo: "Resumen ejecutivo",
    summaryDesc: "Puntos clave del tema estructurados para repasar rápido.",
    summaryPuntosClave: "Puntos clave",
    summaryGenerar: "Generar resumen con IA",
    summaryGenerando: "Generando",
    summaryImprimir: "Imprimir resumen",
    summaryRelacionado: "Relacionado con el examen generado",
    summaryComplementa: "Este resumen complementa las {count} preguntas del test. Repasa los puntos clave antes de hacer el examen.",
    summaryVacío: "Vacío",
    summaryListo: "Listo",
    // Flashcards
    flashcardsTitulo: "Flashcards 3D",
    flashcardsDesc: "Genera un examen para desbloquear las tarjetas de repaso.",
    flashcardsDominada: "Dominada",
    flashcardsRepasar: "Repasar",
    flashcardsVoltear: "Voltear flashcard",
    flashcardsRacha: "Racha:",
    flashcardsDominio: "dominio",
    flashcardsDelante: "Delante",
    flashcardsTocar: "Toca, haz clic o pulsa",
    flashcardsDesliza: "Desliza o usa ← → para navegar",
    flashcardsRespuesta: "Respuesta",
    flashcardsAnterior: "Tarjeta anterior",
    flashcardsSiguiente: "Tarjeta siguiente",
    // Errors
    errNoSesion: "Inicia sesión o crea una cuenta gratuita para generar tests.",
    errGenerarTest: "No se pudo generar el test. Inténtalo de nuevo en unos segundos.",
    errGenerarResumen: "No se pudo generar el resumen. Inténtalo de nuevo en unos segundos.",
    errIA: "La IA gratuita está saturada en este momento. Espera unos segundos y pulsa Reintentar.",
    errSinConexion: "No se pudo conectar con la IA. Comprueba tu conexión y pulsa Reintentar.",
    errGuardarHistorial: "Tu nota se ha calculado, pero no se pudo guardar en el historial. Inténtalo de nuevo.",
    errEliminarTest: "No se pudo eliminar el test.",
    errEliminarPregunta: "No se pudo eliminar la pregunta.",
  },
  en: {
    // Navbar
    navInicio: "Home",
    navPanel: "Dashboard",
    navRepaso: "Review failures",
    navCerrarSesion: "Log out",
    navIniciarSesion: "Log in",
    // Hero
    heroGratis: "Free · 0 €",
    heroTitulo: "StudyHub Pro",
    heroSubtitulo: "Generate tests, flashcards and summaries with AI. Upload notes, whiteboard photos or paste text. Designed for students of the Spanish education system.",
    heroLinkPanel: "Dashboard",
    heroLinkRepaso: "Review",
    tabGenerar: "Generate",
    tabExamen: "Exam",
    tabResumen: "Summary",
    tabFlashcards: "Flashcards",
    // Multimodal upload
    uploadTitulo: "Multimodal input",
    uploadDescripcion: "Paste text, upload a photo of notes/whiteboard or a PDF. Sent directly to Gemini.",
    uploadPlaceholder: "Paste here the topic, class notes or transcription…",
    uploadAsignatura: "Subject",
    uploadBtn: "Generate exam with AI",
    uploadBtnGenerando: "Generating with AI…",
    // Exam mode
    examTitulo: "Exam Mode",
    examDesc: "Simulates a real exam with timer and score out of 10.",
    examPreguntas: "Questions",
    examRitmo: "Exam pace",
    examReglas: "Rules",
    examPenalizacion: "Exam penalty (3 wrong answers subtract 1 correct)",
    examNota: "Score calculated out of 10. Every 3 incorrect answers subtract 1 correct answer.",
    examBtnIniciar: "Start exam",
    examTiempoRestante: "s estimated",
    examPregunta: "Question",
    examAtajos: "Shortcuts: press 1-4 to answer",
    examSiguiente: "Next question",
    examFinalizar: "Finish exam",
    examTerminar: "Finish",
    examExamenFinalizado: "Exam finished",
    examRepasoRespuestas: "Answer review",
    examTu: "Yours:",
    examCorrecta: "Correct:",
    examNuevoExamen: "New exam",
    examRepetirMiniTest: "Repeat mini-test",
    // Dashboard
    dashboardTitulo: "Study dashboard",
    dashboardSubtitulo: "Your progress by subject and recent scores.",
    dashboardNotaMedia: "Global average grade",
    dashboardTotalTests: "Total tests",
    dashboardPreguntasDominadas: "Mastered questions",
    dashboardProgresoAsignatura: "Progress by subject",
    dashboardTestsRecientes: "Recent tests",
    dashboardSinTests: "No tests yet. Generate your first test from the home page.",
    dashboardActualizar: "Refresh",
    dashboardEliminar: "Delete test",
    // Review failures
    reviewTitulo: "Review failures",
    reviewSubtitulo: "Review only the questions you got wrong to reinforce knowledge.",
    reviewMiniTestTitulo: "Failure mini-test",
    reviewMiniTestSub: "Practice the {count} questions you failed, in exam format.",
    reviewSinPendientes: "You have no pending review questions. Well done!",
    reviewGenerarNuevo: "Generate a new test",
    reviewHacerMiniTest: "Take mini-test with my failures",
    reviewOtroRepaso: "Another review",
    reviewDominada: "Mastered",
    reviewFallada: "Failed",
    reviewMarcarDominada: "Mark as mastered",
    reviewEliminar: "Delete",
    reviewPreguntaActual: "Current question",
    reviewSiguientePregunta: "Next failed question",
    reviewYaDominada: "Already mastered, don't repeat",
    // Auth
    authIniciarSesion: "Log in",
    authCrearCuenta: "Create account",
    authAcceder: "Log in to save your tests and review your failures.",
    authAccesoDesc: "Log in to save your tests and review your failures.",
    authRegisCrear: "Register",
    authRegisCrearDesc: "Register and start studying right away.",
    authNombre: "Full name",
    authCorreo: "Email",
    authContrasena: "Password",
    authBtnIngresar: "Sign in",
    authBtnCrear: "Create account",
    authBtnEntrando: "Signing in…",
    authBtnCreando: "Creating account…",
    authOContinuar: "Or continue with",
    authConGoogle: "Google",
    authNoCuenta: "Don't have an account?",
    authYaCuenta: "Already have an account?",
    authRegístrate: "Register",
    authIniciaSesion: "Log in",
    authSupabaseNoConfig: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in environment variables.",
    // Footer
    footerDesc: "StudyHub · Intelligent study for the Spanish education system",
    footerCafe: "Does it help you pass? Buy me a coffee ☕",
    // Common
    commonGuardando: "Saving result to your profile…",
    commonResultadoGuardado: "Result saved",
    commonNoSePudoGuardar: "Could not save",
    commonError: "Error",
    commonReintentar: "Retry",
    commonCargando: "Loading…",
    // PDF
    pdfTitulo: "Export to PDF / Print",
    pdfDesc: "Generate a clean exam sheet with questions and answer key.",
    pdfVistaPrevia: "Exam sheet preview",
    pdfNotaFinal: "Final grade",
    pdfImprimir: "Print / Save PDF",
    pdfHojaPreparada: "Sheet ready",
    // Executive summary
    summaryTitulo: "Executive summary",
    summaryDesc: "Key points of the topic structured for quick review.",
    summaryPuntosClave: "Key points",
    summaryGenerar: "Generate summary with AI",
    summaryGenerando: "Generating",
    summaryImprimir: "Print summary",
    summaryRelacionado: "Related to the generated exam",
    summaryComplementa: "This summary complements the {count} test questions. Review key points before taking the exam.",
    summaryVacío: "Empty",
    summaryListo: "Ready",
    // Flashcards
    flashcardsTitulo: "3D Flashcards",
    flashcardsDesc: "Generate an exam to unlock review cards.",
    flashcardsDominada: "Mastered",
    flashcardsRepasar: "Review",
    flashcardsVoltear: "Flip flashcard",
    flashcardsRacha: "Streak:",
    flashcardsDominio: "mastery",
    flashcardsDelante: "Front",
    flashcardsTocar: "Tap, click or press",
    flashcardsDesliza: "Swipe or use ← → to navigate",
    flashcardsRespuesta: "Answer",
    flashcardsAnterior: "Previous card",
    flashcardsSiguiente: "Next card",
    // Errors
    errNoSesion: "Log in or create a free account to generate tests.",
    errGenerarTest: "Could not generate test. Try again in a few seconds.",
    errGenerarResumen: "Could not generate summary. Try again in a few seconds.",
    errIA: "The free AI is saturated right now. Wait a few seconds and press Retry.",
    errSinConexion: "Could not connect to the AI. Check your connection and press Retry.",
    errGuardarHistorial: "Your score has been calculated but could not be saved to history. Try again.",
    errEliminarTest: "Could not delete test.",
    errEliminarPregunta: "Could not delete question.",
  },
  fr: {
    // Navbar
    navInicio: "Accueil",
    navPanel: "Tableau de bord",
    navRepaso: "Révision des échecs",
    navCerrarSesion: "Déconnexion",
    navIniciarSesion: "Connexion",
    // Hero
    heroGratis: "Gratuit · 0 €",
    heroTitulo: "StudyHub Pro",
    heroSubtitulo: "Générez des tests, fiches et résumés avec l'IA. Téléchargez des notes, des photos du tableau ou collez du texte. Conçu pour les étudiants du système éducatif espagnol.",
    heroLinkPanel: "Tableau de bord",
    heroLinkRepaso: "Révision",
    tabGenerar: "Générer",
    tabExamen: "Examen",
    tabResumen: "Résumé",
    tabFlashcards: "Fiches",
    // Multimodal upload
    uploadTitulo: "Entrée multimodale",
    uploadDescripcion: "Collez du texte, téléchargez une photo de notes/tableau ou un PDF. Envoyé directement à Gemini.",
    uploadPlaceholder: "Collez ici le sujet, les notes de cours ou la transcription…",
    uploadAsignatura: "Matière",
    uploadBtn: "Générer un examen avec l'IA",
    uploadBtnGenerando: "Génération avec l'IA…",
    // Exam mode
    examTitulo: "Mode Examen",
    examDesc: "Simule un véritable examen avec chronomètre et note sur 10.",
    examPreguntas: "Questions",
    examRitmo: "Rythme de l'examen",
    examReglas: "Règles",
    examPenalizacion: "Pénalité type examen (3 erreurs retirent 1 bonne réponse)",
    examNota: "Note calculée sur 10. Chaque 3 réponses incorrectes retirent 1 bonne réponse.",
    examBtnIniciar: "Commencer l'examen",
    examTiempoRestante: "s estimés",
    examPregunta: "Question",
    examAtajos: "Raccourcis : appuyez sur 1-4 pour répondre",
    examSiguiente: "Question suivante",
    examFinalizar: "Terminer l'examen",
    examTerminar: "Terminer",
    examExamenFinalizado: "Examen terminé",
    examRepasoRespuestas: "Révision des réponses",
    examTu: "Votre réponse:",
    examCorrecta: "Réponse correcte:",
    examNuevoExamen: "Nouvel examen",
    examRepetirMiniTest: "Refaire le mini-test",
    // Dashboard
    dashboardTitulo: "Tableau de bord d'étude",
    dashboardSubtitulo: "Votre progression par matière et notes récentes.",
    dashboardNotaMedia: "Moyenne globale",
    dashboardTotalTests: "Total des tests",
    dashboardPreguntasDominadas: "Questions maîtrisées",
    dashboardProgresoAsignatura: "Progression par matière",
    dashboardTestsRecientes: "Tests récents",
    dashboardSinTests: "Aucun test pour l'instant. Générez votre premier test depuis la page d'accueil.",
    dashboardActualizar: "Actualiser",
    dashboardEliminar: "Supprimer le test",
    // Review failures
    reviewTitulo: "Révision des erreurs",
    reviewSubtitulo: "Révisez uniquement les questions que vous avez ratées pour consolider vos connaissances.",
    reviewMiniTestTitulo: "Mini-test d'erreurs",
    reviewMiniTestSub: "Entraînez-vous sur les {count} questions que vous avez échouées, au format examen.",
    reviewSinPendientes: "Vous n'avez aucune question de révision en attente. Bravo !",
    reviewGenerarNuevo: "Générer un nouveau test",
    reviewHacerMiniTest: "Faire un mini-test avec mes erreurs",
    reviewOtroRepaso: "Autre révision",
    reviewDominada: "Maîtrisée",
    reviewFallada: "Échouée",
    reviewMarcarDominada: "Marquer comme maîtrisée",
    reviewEliminar: "Supprimer",
    reviewPreguntaActual: "Question actuelle",
    reviewSiguientePregunta: "Question échouée suivante",
    reviewYaDominada: "Déjà maîtrisée, ne pas répéter",
    // Auth
    authIniciarSesion: "Connexion",
    authCrearCuenta: "Créer un compte",
    authAcceder: "Connectez-vous pour sauvegarder vos tests et réviser vos erreurs.",
    authAccesoDesc: "Connectez-vous pour sauvegarder tus tests et réviser vos erreurs.",
    authRegisCrear: "S'inscrire",
    authRegisCrearDesc: "Inscrivez-vous et commencez à étudier immédiatement.",
    authNombre: "Nom complet",
    authCorreo: "Email",
    authContrasena: "Mot de passe",
    authBtnIngresar: "Se connecter",
    authBtnCrear: "Créer un compte",
    authBtnEntrando: "Connexion…",
    authBtnCreando: "Création du compte…",
    authOContinuar: "Ou continuer avec",
    authConGoogle: "Google",
    authNoCuenta: "Vous n'avez pas de compte ?",
    authYaCuenta: "Vous avez déjà un compte ?",
    authRegístrate: "S'inscrire",
    authIniciaSesion: "Se connecter",
    authSupabaseNoConfig: "Supabase n'est pas configuré. Ajoutez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans les variables d'environnement.",
    // Footer
    footerDesc: "StudyHub · Étude intelligente pour le système éducatif espagnol",
    footerCafe: "Cela vous aide à réussir ? Offrez-moi un café ☕",
    // Common
    commonGuardando: "Enregistrement du résultat dans votre profil…",
    commonResultadoGuardado: "Résultat enregistré",
    commonNoSePudoGuardar: "Impossible d'enregistrer",
    commonError: "Erreur",
    commonReintentar: "Réessayer",
    commonCargando: "Chargement…",
    // PDF
    pdfTitulo: "Exporter en PDF / Imprimer",
    pdfDesc: "Générez une feuille d'examen propre avec les questions et le corrigé.",
    pdfVistaPrevia: "Aperçu de la feuille d'examen",
    pdfNotaFinal: "Note finale",
    pdfImprimir: "Imprimer / Enregistrer PDF",
    pdfHojaPreparada: "Feuille prête",
    // Executive summary
    summaryTitulo: "Résumé exécutif",
    summaryDesc: "Points clés du sujet structurés pour une révision rapide.",
    summaryPuntosClave: "Points clés",
    summaryGenerar: "Générer un résumé avec l'IA",
    summaryGenerando: "Génération",
    summaryImprimir: "Imprimer le résumé",
    summaryRelacionado: "Lié à l'examen généré",
    summaryComplementa: "Ce résumé complète les {count} questions du test. Révisez les points clés avant de passer l'examen.",
    summaryVacío: "Vide",
    summaryListo: "Prêt",
    // Flashcards
    flashcardsTitulo: "Fiches 3D",
    flashcardsDesc: "Générez un examen pour débloquer les fiches de révision.",
    flashcardsDominada: "Maîtrisée",
    flashcardsRepasar: "Réviser",
    flashcardsVoltear: "Retourner la fiche",
    flashcardsRacha: "Série:",
    flashcardsDominio: "maîtrise",
    flashcardsDelante: "Recto",
    flashcardsTocar: "Tapez, cliquez ou appuyez sur",
    flashcardsDesliza: "Glissez ou utilisez ← → pour naviguer",
    flashcardsRespuesta: "Réponse",
    flashcardsAnterior: "Carte précédente",
    flashcardsSiguiente: "Carte suivante",
    // Errors
    errNoSesion: "Connectez-vous ou créez un compte gratuit pour générer des tests.",
    errGenerarTest: "Impossible de générer le test. Réessayez dans quelques secondes.",
    errGenerarResumen: "Impossible de générer le résumé. Réessayez dans quelques secondes.",
    errIA: "L'IA gratuite est saturée pour le moment. Attendez quelques secondes et appuyez sur Réessayer.",
    errSinConexion: "Impossible de se connecter à l'IA. Vérifiez votre connexion et appuyez sur Réessayer.",
    errGuardarHistorial: "Votre note a été calculée mais n'a pas pu être enregistrée dans l'historique. Réessayez.",
    errEliminarTest: "Impossible de supprimer le test.",
    errEliminarPregunta: "Impossible de supprimer la question.",
  },
};

export function t(lang: Lang, key: keyof Translations, params?: Record<string, string | number>): string {
  let text = translations[lang][key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}

export function getStoredLang(): Lang {
  if (typeof window === "undefined") return "es";
  const stored = localStorage.getItem("studyhub-lang") as Lang | null;
  return stored && ["es", "en", "fr"].includes(stored) ? stored : "es";
}

export function saveLang(lang: Lang): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("studyhub-lang", lang);
  document.documentElement.lang = lang;
}
