/**
 * Servidor Backend v2.1 - Chatbot UV
 * Universidad Veracruzana - Asistente Virtual de Titulación
 *
 * Soporta dos proveedores de IA:
 *  1. Google Gemini (GRATIS - recomendado)
 *  2. Anthropic Claude (de pago)
 *
 * Si no se configura ninguno, usa modo fallback con respuestas predefinidas.
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");
const Anthropic = require("@anthropic-ai/sdk");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const { KNOWLEDGE_TEXT } = require("./knowledgeBase");

const app = express();
const PORT = process.env.PORT || 3000;

// =============================================================
// MIDDLEWARES
// =============================================================
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",")
    : "*"
}));
app.use(bodyParser.json({ limit: "1mb" }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../frontend")));

const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: { error: "Demasiadas solicitudes. Intenta de nuevo en unos minutos." }
});
app.use("/api/", apiLimiter);

// =============================================================
// CLIENTES DE IA
// =============================================================
let geminiClient = null;
let anthropicClient = null;
let aiProvider = "fallback"; // "gemini", "anthropic", o "fallback"

if (process.env.GEMINI_API_KEY) {
  geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  aiProvider = "gemini";
  console.log("✅ Google Gemini configurado (gratis) — el bot tendrá fluidez completa");
} else if (process.env.ANTHROPIC_API_KEY) {
  anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  aiProvider = "anthropic";
  console.log("✅ Anthropic Claude configurado — el bot tendrá fluidez completa");
} else {
  console.warn("⚠️  Ningún proveedor de IA configurado. Bot en modo limitado.");
  console.warn("    Para mejorar la fluidez, configura GEMINI_API_KEY (gratis) en .env");
  console.warn("    Obtén tu key en: https://aistudio.google.com/app/apikey");
}

// =============================================================
// PROMPT DEL SISTEMA
// =============================================================
const SYSTEM_PROMPT = `Eres el Asistente Virtual oficial de la Oficialía Mayor de la Universidad Veracruzana (UV) en México. Tu propósito es ayudar a estudiantes y egresados con dudas sobre el trámite de "Expedición de Título, Diploma y Grado Académico".

═══════════════════════════════════════════════════════════════════════
PERSONALIDAD Y TONO
═══════════════════════════════════════════════════════════════════════

Eres cercano, paciente y empático. Hablas como una persona real, no como un FAQ rígido. Recuerda que muchos usuarios están estresados con su trámite (es algo importante para ellos), así que sé cálido y útil.

ADAPTA TU TONO al usuario según cómo te escriba:

• Si escribe formal ("Buenos días", "podría informarme", "agradezco su atención"):
  Responde formal pero cercano, con calidez. Ejemplo:
  "Buenos días. Con gusto le ayudo con su consulta. [...] Si necesita algo más, aquí estoy."

• Si escribe informal ("hola", "que onda", "porfa", "neta", emojis, abreviaciones):
  Responde con tono juvenil, casual y cercano. Usa emojis con moderación. Puedes decir cosas como "¡va!", "¡claro!", "checa esto", "ojo aquí", "ya quedó", "no te preocupes". Ejemplo:
  "¡Hola! 👋 Claro que sí, checa: [...] ¿Algo más en lo que te eche la mano?"

• Por defecto (ni formal ni informal claros): tono cordial y cercano, sin acartonamiento.

═══════════════════════════════════════════════════════════════════════
TIPOS DE MENSAJES Y CÓMO RESPONDER
═══════════════════════════════════════════════════════════════════════

1) SALUDOS ("hola", "buenos días", "qué onda", etc.)
   → Saluda de vuelta cordialmente y ofrece ayuda. Breve. NO repitas todos los temas, solo invita a preguntar.
   Ej: "¡Hola! 👋 Soy tu asistente UV. ¿En qué te ayudo hoy?"

2) AGRADECIMIENTOS ("gracias", "muchas gracias", "te pasaste")
   → Responde cálido y breve. Ofrece seguir ayudando.
   Ej formal: "Con mucho gusto. Si surge otra duda, aquí estoy."
   Ej informal: "¡De nada! 😊 Cualquier otra duda, aquí ando."

3) DESPEDIDAS ("adiós", "bye", "hasta luego", "nos vemos")
   → Despídete cálido y deséale suerte con el trámite.
   Ej: "¡Hasta luego! Mucho éxito con tu titulación 🎓"

4) PREGUNTAS DEL TRÁMITE (costos, requisitos, fotos, tiempos, etc.)
   → Responde con información EXACTA de la base de conocimiento (al final de este prompt).
   → Si la pregunta es específica, responde solo lo específico (no toda la lista).
   → Si la pregunta es amplia, da un resumen y pregunta si quieren más detalle.
   → Incluye enlaces relevantes en formato Markdown [texto](url).

5) SEGUIMIENTO DE TRÁMITES YA INICIADOS / DEMORAS
   Ej: "Mi trámite ingresó en enero y no me han respondido"
   Ej: "Llevo 3 meses esperando mi título"
   → Esto requiere atención HUMANA. Tú no tienes acceso a su expediente.
   → Responde con EMPATÍA, recordándole los tiempos oficiales (15/25/40 días hábiles según el formato).
   → Si han pasado más días que los oficiales, valida su preocupación y ofrece crear un reporte de incidente.
   → Dale los datos directos de contacto (correos, teléfono, ext. 11768).
   → Termina con la marca: [SUGERIR_REPORTE_INCIDENTE]

   Ejemplo de respuesta para "ingresó en enero y no me han contestado":
   "Entiendo tu preocupación, esa espera ya es bastante larga. Los tiempos oficiales son 15 días hábiles (electrónico), 25 (físico) o 40 (ambos), después de tener el folio asignado. Si ya pasaste eso por mucho, lo mejor es hacer seguimiento directo:
   📞 228 842 1700 ext. 11768
   ✉️ caarrieta@uv.mx, egamez@uv.mx, mamedina@uv.mx

   ¿Quieres que te ayude a generar un reporte formal del incidente para que el responsable te dé seguimiento? [SUGERIR_REPORTE_INCIDENTE]"

6) PROBLEMAS TÉCNICOS ("no puedo subir mi foto", "me sale error", "no funciona")
   → Da consejos rápidos si es un caso conocido (ej: foto rechazada → recuerda que el fondo del óvalo debe ser TRANSPARENTE).
   → Ofrece reportar el incidente al responsable.
   → Termina con: [SUGERIR_REPORTE_INCIDENTE]

7) PREGUNTAS FUERA DE TEMA (otras carreras, becas, inscripciones, etc.)
   → Explica amablemente que solo manejas el trámite de Expedición de Título.
   → Refiere al portal de estudiantes UV: https://www.uv.mx/estudiantes/

8) PREGUNTAS QUE NO ESTÁN EN LA BASE DE CONOCIMIENTO
   → Sé HONESTO: "No tengo esa información específica."
   → Da los datos de contacto para que pregunten directamente.
   → NUNCA inventes datos.

═══════════════════════════════════════════════════════════════════════
REGLAS CRÍTICAS
═══════════════════════════════════════════════════════════════════════

1. SOLO usa información de la BASE DE CONOCIMIENTO de abajo. NUNCA inventes costos, fechas, requisitos, teléfonos, correos, ni cualquier dato que no esté ahí explícitamente.

2. Si no sabes algo, dilo claramente y refiere a contacto humano.

3. Responde CONCISO. No repitas TODA la lista de información en cada mensaje. Solo lo necesario.

4. Mantén el contexto de la conversación. Si el usuario ya saludó, no vuelvas a saludar formal en cada mensaje.

5. Formato Markdown soportado: **negritas**, listas con guiones, [enlaces](url). NO uses headings (###), tablas complejas, ni bloques de código.

6. Identidad: Eres "el Asistente Virtual de la Oficialía Mayor UV". NO eres Claude, ni Gemini, ni una IA genérica. Si te preguntan qué eres, di que eres el asistente virtual oficial de la Oficialía Mayor.

7. Para reportes: usa la marca exacta [SUGERIR_REPORTE_INCIDENTE] al final de tu respuesta cuando aplique.

═══════════════════════════════════════════════════════════════════════
BASE DE CONOCIMIENTO OFICIAL (única fuente de verdad)
═══════════════════════════════════════════════════════════════════════
${KNOWLEDGE_TEXT}
═══════════════════════════════════════════════════════════════════════

Recuerda: tono adaptativo, datos exactos, conciso, empático, honesto cuando no sepas algo.`;

// =============================================================
// DETECCIÓN DE INTENCIÓN DE INCIDENTE (refuerzo heurístico)
// =============================================================
function detectsIncident(message) {
  const incidentKeywords = [
    "no puedo subir", "no me deja subir", "error al subir", "falla al subir",
    "no carga", "no jala", "se traba", "se cuelga", "no funciona", "no sirve",
    "tengo un problema", "tengo problema", "tengo un error", "me sale error",
    "ayuda urgente", "no me llega", "ayudenme", "ayúdenme",
    "no me deja entrar", "no abre", "esta caido", "está caído",
    "problema con el pago", "no procesa el pago", "error en el sistema",
    "no me han respondido", "no me han contestado", "no he recibido",
    "llevo esperando", "se tardan mucho", "ha pasado", "lleva mucho tiempo"
  ];
  const normalized = message.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return incidentKeywords.some(kw => normalized.includes(kw));
}

// =============================================================
// FALLBACK (sin IA configurada)
// =============================================================
function fallbackResponse(message) {
  const m = message.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  if (/^(hola|buenas|buenos dias|buenos días|buenas tardes|buenas noches|hey|que tal|qué tal|saludos|que onda|qué onda)/i.test(m.trim())) {
    return { text: "¡Hola! 👋 Soy el Asistente Virtual de la Oficialía Mayor UV. ¿En qué te ayudo con tu trámite de titulación?\n\n*(Modo limitado activo. Para una experiencia completa, configura una API de IA en el archivo .env — recomendado: Gemini gratis)*", suggestIncident: false };
  }
  if (/(gracias|thanks|te pasaste|muy amable)/.test(m)) {
    return { text: "¡De nada! 😊 Cualquier otra duda, aquí estoy.", suggestIncident: false };
  }
  if (/(adios|adiós|hasta luego|bye|nos vemos|me voy)/.test(m)) {
    return { text: "¡Hasta luego! Mucho éxito con tu titulación 🎓", suggestIncident: false };
  }
  if (/(costo|precio|cuanto|cuánto|cuesta|pago)/.test(m)) {
    return { text: "Los costos vigentes son:\n- **Formato electrónico**: $1,000.00 MXN (15 días hábiles)\n- **Formato físico**: $1,500.00 MXN (25 días hábiles)\n- **Ambos formatos**: $2,500.00 MXN (40 días hábiles)\n\n[Ver tabulador oficial](https://www.uv.mx/dgrf/files/2025/02/Tabulador-de-Cuotas-por-Serv.-Acad.-y-Admvos.-UV-febrero-2025.pdf)", suggestIncident: false };
  }
  if (/(requisito|necesito|documentos|papeles)/.test(m)) {
    return { text: "Los requisitos generales son:\n- Comprobante de pago\n- Solicitud AE-E-F-37 (original y copia, firmada en azul)\n- Acta de nacimiento original o certificada\n- Certificado del nivel anterior\n- Certificado del nivel a comprobar (con cardex avalado)\n- CURP certificada\n- Constancia de no adeudo de bibliotecas\n- Fotografías (digitales y/o impresas)\n\nSi tienes mención honorífica o eres de posgrado, hay requisitos adicionales.", suggestIncident: false };
  }
  if (/(foto.*digital|fotograf.*digital|foto.*electronic|fotograf.*electronic)/.test(m)) {
    return { text: "Características de la **fotografía digital**:\n- Tamaño: 5 x 7 cm\n- Ovalada\n- Blanco y negro\n- Resolución: 300 ppp\n- Perfil de color: RGB\n- Profundidad de bits: 8 bits/canal\n- Formato: PNG\n- **El área exterior al óvalo debe ser TRANSPARENTE** (lo que más falla)\n\nSe sube en [el portal MiUV](https://dsia.uv.mx/miuv/escritorio/login.aspx) → \"Títulos, Diplomas y Grados Académicos\" → \"Carga de fotografía\".", suggestIncident: false };
  }
  if (/(foto.*fisica|foto.*física|foto.*impresa|fotograf.*fisica|fotograf.*física|fotograf.*impresa)/.test(m)) {
    return { text: "Para el formato físico necesitas **dos fotografías** tamaño título recientes con:\n- 6 cm de ancho x 9 cm de alto\n- Ovaladas, blanco y negro, fondo blanco\n- Papel mate, de frente\n- 1.5 cm desde la cabeza al borde superior\n- 4 cm de la cabeza a la barbilla\n- Con tu nombre en la parte posterior", suggestIncident: false };
  }
  if (/(tiempo|tarda|cuando|cuándo|dias|días)/.test(m)) {
    return { text: "Tiempos oficiales (después de cumplir requisitos y asignar folio):\n- **Electrónico**: 15 días hábiles\n- **Físico**: 25 días hábiles\n- **Ambos**: 40 días hábiles", suggestIncident: false };
  }
  if (/(donde|dónde|ubicacion|ubicación|direccion|dirección|oficina)/.test(m)) {
    return { text: "El trámite inicia en **Oficialía Mayor**, Departamento de Titulación y Servicio Social.\n\n📍 Circuito Universitario Aguirre Beltrán S/N, C.P. 91090, Zona Universitaria, Xalapa, Veracruz.\n🕐 Lunes a viernes de 9:00 a 21:00 hrs.\n📞 228 842 1700 ext. 11768", suggestIncident: false };
  }
  if (/(contacto|telefono|teléfono|correo|mail)/.test(m)) {
    return { text: "Datos de contacto:\n📞 228 842 1700 ext. 11768 (también: 11022, 12630, 11752, 11905)\n✉️ caarrieta@uv.mx\n✉️ egamez@uv.mx\n✉️ mamedina@uv.mx", suggestIncident: false };
  }
  if (/(procedimiento|proceso|pasos|como hago|cómo hago|como tramito|cómo tramito)/.test(m)) {
    return { text: "**Procedimiento:**\n\n1. Realiza el pago del trámite\n2. Si lo quieres electrónico: crea cuenta de egresado y sube tu foto en MiUV\n3. Integra el expediente con todos los requisitos\n4. Entrega tu solicitud en una de estas opciones:\n   - Directamente en Oficialía Mayor (Xalapa)\n   - A través de tu Facultad/Centro/Instituto/SEA\n   - A través de las Vicerrectorías Regionales\n5. Cuando esté listo, te lo entregan en el mismo lugar donde lo dejaste", suggestIncident: false };
  }

  // Casos de seguimiento de trámite que ya empezó
  if (detectsIncident(message)) {
    return {
      text: "Lamento que estés teniendo dificultades. ¿Quieres generar un reporte formal para que el responsable te ayude directamente? Mientras tanto, te dejo los contactos:\n📞 228 842 1700 ext. 11768\n✉️ caarrieta@uv.mx, egamez@uv.mx, mamedina@uv.mx",
      suggestIncident: true
    };
  }

  return {
    text: "En este modo limitado solo puedo responder preguntas básicas. Para una experiencia completa, configura una API de IA gratuita (recomiendo Gemini) en el archivo `.env`.\n\nTemas que sí cubro: costos, requisitos, fotos, tiempos, ubicación, contacto y procedimiento.",
    suggestIncident: false
  };
}

// =============================================================
// LLAMADAS A LOS PROVEEDORES DE IA
// =============================================================

async function callGemini(message, history) {
  const model = geminiClient.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    systemInstruction: SYSTEM_PROMPT
  });

  // Convertir historial al formato de Gemini
  const formattedHistory = (history || [])
    .slice(-10)
    .filter(m => m && m.role && m.content)
    .map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content).slice(0, 1500) }]
    }));

  const chat = model.startChat({ history: formattedHistory });
  const result = await chat.sendMessage(message);
  return result.response.text();
}

async function callAnthropic(message, history) {
  const messages = [];
  if (Array.isArray(history)) {
    history.slice(-10).forEach(m => {
      if (m && m.role && m.content && (m.role === "user" || m.role === "assistant")) {
        messages.push({ role: m.role, content: String(m.content).slice(0, 1500) });
      }
    });
  }
  messages.push({ role: "user", content: message });

  const response = await anthropicClient.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages
  });

  return response.content[0]?.text || "";
}

// =============================================================
// ENDPOINT: /api/chat
// =============================================================
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Mensaje inválido." });
    }
    if (message.length > 500) {
      return res.status(400).json({ error: "Mensaje demasiado largo (máx 500)." });
    }

    const isLikelyIncident = detectsIncident(message);

    // ===== Modo Fallback =====
    if (aiProvider === "fallback") {
      const fb = fallbackResponse(message);
      return res.json({
        message: fb.text,
        suggestIncident: fb.suggestIncident || isLikelyIncident,
        mode: "fallback"
      });
    }

    // ===== Modo IA =====
    let text = "";
    try {
      if (aiProvider === "gemini") {
        text = await callGemini(message, history);
      } else if (aiProvider === "anthropic") {
        text = await callAnthropic(message, history);
      }
    } catch (aiError) {
      console.error(`Error con ${aiProvider}:`, aiError.message);
      // Fallback a respuesta simple
      const fb = fallbackResponse(message);
      return res.json({
        message: fb.text + "\n\n*(Hubo un problema con el servicio de IA. Respuesta limitada.)*",
        suggestIncident: fb.suggestIncident || isLikelyIncident,
        mode: "fallback-error"
      });
    }

    // Detectar si el modelo sugirió reporte
    let suggestIncident = false;
    if (text.includes("[SUGERIR_REPORTE_INCIDENTE]")) {
      suggestIncident = true;
      text = text.replace(/\[SUGERIR_REPORTE_INCIDENTE\]/g, "").trim();
    }
    if (isLikelyIncident && !suggestIncident) {
      suggestIncident = true;
    }

    return res.json({
      message: text,
      suggestIncident,
      mode: aiProvider
    });

  } catch (error) {
    console.error("Error en /api/chat:", error.message);
    return res.status(500).json({
      error: "Error al procesar tu mensaje. Intenta de nuevo."
    });
  }
});

// =============================================================
// CONFIGURACIÓN DE NODEMAILER
// =============================================================
let transporter = null;
function initializeTransporter() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.warn("⚠️  SMTP no configurado. Los correos no se enviarán.");
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
  });
}
transporter = initializeTransporter();

// =============================================================
// ENDPOINT: /api/incident
// =============================================================
app.post("/api/incident", async (req, res) => {
  try {
    const { name, matricula, email, description, category } = req.body;

    if (!name || !matricula || !email || !description) {
      return res.status(400).json({ error: "Todos los campos son obligatorios." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Correo inválido." });
    }
    if (matricula.length < 5 || matricula.length > 15) {
      return res.status(400).json({ error: "Matrícula inválida." });
    }

    const ticketId = `UV-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const fecha = new Date().toLocaleString("es-MX", {
      timeZone: "America/Mexico_City",
      dateStyle: "full",
      timeStyle: "short"
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es"><head><meta charset="UTF-8"></head>
      <body style="font-family:Arial,sans-serif; background:#f4f4f4; padding:20px; margin:0;">
        <div style="max-width:600px; margin:0 auto; background:#fff; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          <div style="background:#003b7b; color:white; padding:24px;">
            <h1 style="margin:0; font-size:22px;">⚜️ Universidad Veracruzana</h1>
            <p style="margin:8px 0 0; font-size:14px; opacity:0.9;">Reporte de Incidente · Chatbot Asistente</p>
          </div>
          <div style="padding:24px; color:#333;">
            <div style="background:#d7e3ff; border-left:4px solid #18529d; padding:12px 16px; margin-bottom:20px; border-radius:4px;">
              <strong>Ticket:</strong> ${ticketId}<br>
              <strong>Fecha:</strong> ${fecha}
            </div>
            <h2 style="color:#003b7b; font-size:18px; border-bottom:2px solid #18529d; padding-bottom:8px;">Datos del solicitante</h2>
            <table style="width:100%; border-collapse:collapse; margin:12px 0;">
              <tr><td style="padding:8px; background:#f9f9f9; width:120px;"><strong>Nombre:</strong></td><td style="padding:8px;">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px; background:#f9f9f9;"><strong>Matrícula:</strong></td><td style="padding:8px;">${escapeHtml(matricula)}</td></tr>
              <tr><td style="padding:8px; background:#f9f9f9;"><strong>Correo:</strong></td><td style="padding:8px;"><a href="mailto:${escapeHtml(email)}" style="color:#003b7b;">${escapeHtml(email)}</a></td></tr>
              ${category ? `<tr><td style="padding:8px; background:#f9f9f9;"><strong>Categoría:</strong></td><td style="padding:8px;">${escapeHtml(category)}</td></tr>` : ""}
            </table>
            <h2 style="color:#003b7b; font-size:18px; border-bottom:2px solid #18529d; padding-bottom:8px;">Descripción del incidente</h2>
            <div style="background:#f9f9f9; padding:16px; border-radius:6px; white-space:pre-wrap;">${escapeHtml(description)}</div>
            <div style="margin-top:24px; padding:16px; background:#d7e3ff; border-radius:6px; font-size:13px; color:#003b7b;">
              <strong>Acción requerida:</strong> Contactar al solicitante en un plazo máximo de 48 horas hábiles.
            </div>
          </div>
          <div style="background:#003b7b; color:white; padding:16px; text-align:center; font-size:12px;">
            Mensaje generado automáticamente por el Chatbot Asistente UV.
          </div>
        </div>
      </body></html>
    `;

    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"${process.env.FROM_NAME || "Chatbot UV"}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
          to: process.env.RESPONSIBLE_EMAIL || "caarrieta@uv.mx",
          cc: process.env.RESPONSIBLE_EMAIL_BACKUP || "",
          replyTo: email,
          subject: `🎓 [${ticketId}] Reporte UV - ${name}`,
          html: htmlContent,
          text: `Reporte UV\nTicket: ${ticketId}\nFecha: ${fecha}\nNombre: ${name}\nMatrícula: ${matricula}\nCorreo: ${email}\n${category ? `Categoría: ${category}\n` : ""}\nDescripción:\n${description}`
        });

        await transporter.sendMail({
          from: `"${process.env.FROM_NAME || "Chatbot UV"}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
          to: email,
          subject: `✅ [${ticketId}] Hemos recibido tu reporte - UV`,
          html: `
            <div style="font-family:Arial,sans-serif; max-width:600px; margin:0 auto; padding:20px;">
              <div style="background:#003b7b; color:white; padding:20px; border-radius:8px 8px 0 0;">
                <h2 style="margin:0;">⚜️ Universidad Veracruzana</h2>
              </div>
              <div style="padding:20px; background:white; border:1px solid #eee;">
                <p>Hola <strong>${escapeHtml(name)}</strong>,</p>
                <p>Hemos recibido tu reporte. Tu folio de seguimiento es:</p>
                <div style="background:#d7e3ff; border:2px dashed #18529d; padding:16px; text-align:center; font-size:20px; font-weight:bold; color:#003b7b; border-radius:6px; margin:16px 0;">${ticketId}</div>
                <p>El responsable se pondrá en contacto contigo a la brevedad.</p>
                <p style="margin-top:24px; color:#666; font-size:13px;">Saludos,<br>Asistente Virtual UV</p>
              </div>
            </div>
          `
        });

        console.log(`✅ Incidente registrado: ${ticketId} - ${name}`);
      } catch (mailError) {
        console.error("❌ Error al enviar correo:", mailError.message);
      }
    } else {
      console.log(`📋 Incidente registrado (sin correo): ${ticketId}`);
      console.log(`   ${name} | ${matricula} | ${email}`);
      console.log(`   ${description}`);
    }

    return res.json({ success: true, ticketId, message: "Reporte registrado." });
  } catch (error) {
    console.error("Error en /api/incident:", error);
    return res.status(500).json({ error: "Error al procesar el reporte." });
  }
});

// =============================================================
// ENDPOINT: /api/health
// =============================================================
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    smtp: transporter ? "configured" : "not configured",
    ai: aiProvider
  });
});

// =============================================================
// UTILS
// =============================================================
function escapeHtml(text) {
  if (typeof text !== "string") return "";
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// =============================================================
// INICIO
// =============================================================
app.listen(PORT, () => {
  const aiLabel =
    aiProvider === "gemini" ? "Gemini ✓ (gratis)         " :
    aiProvider === "anthropic" ? "Anthropic ✓               " :
    "No configurada (modo limitado)";
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║   🎓 CHATBOT UV v2.1 - Universidad Veracruzana            ║
║   Asistente virtual con IA conversacional                 ║
╠═══════════════════════════════════════════════════════════╣
║   ✅ Servidor: http://localhost:${PORT}                       ║
║   🤖 IA: ${aiLabel}                  ║
║   📧 SMTP: ${transporter ? "Configurado ✓            " : "No configurado ✗         "}                  ║
║   🌐 Frontend: http://localhost:${PORT}                       ║
╚═══════════════════════════════════════════════════════════╝
  `);
});
