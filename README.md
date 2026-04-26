# 🎓 Chatbot UV — Asistente Virtual de Titulación v2.1

Asistente virtual con **IA conversacional** para la **Universidad Veracruzana**. Responde dudas sobre el trámite de **Expedición de Título, Diploma y Grado Académico** y permite reportar incidentes que se envían automáticamente al responsable por correo.

---

## ✨ Características v2.1

- 🤖 **IA conversacional fluida** (Google Gemini gratis o Anthropic Claude)
- 🧠 **Mantiene contexto** de la conversación (recuerda lo que ya hablaron)
- 🎭 **Detección automática de tono** formal vs informal
- 💬 **Maneja saludos, agradecimientos, despedidas** y conversación natural
- 🆘 **Detecta automáticamente problemas** y ofrece reporte de incidente
- 📨 **Sistema de reportes** con envío de correo y folio único
- 🎨 **Diseño moderno** alineado a la identidad UV (azul + verde)
- 📱 **Totalmente responsivo** (móvil, tablet, desktop)

---

## 🚀 Instalación

### 1. Requisitos previos
- **Node.js** v18 o superior ([descargar](https://nodejs.org))

### 2. Instalar dependencias

```bash
cd backend
npm install
```

### 3. Configurar `.env`

```bash
cp .env.example .env
```

Edita el archivo `.env` y configura UNA de las opciones de IA (siguiente sección).

### 4. Arrancar

```bash
npm start
```

Abre tu navegador en: **http://localhost:3000**

---

## 🤖 Configurar la IA (paso clave)

El bot necesita una IA para ser fluido. Tienes 3 opciones:

### Opción A: Google Gemini (RECOMENDADO — GRATIS) ⭐

Es 100% gratis, fluido y rápido. Perfecto para este caso.

**Pasos:**

1. Ve a https://aistudio.google.com/app/apikey
2. Inicia sesión con tu cuenta de Google
3. Click en **"Create API key"** → **"Create API key in new project"**
4. Copia la key que aparece (es una cadena larga tipo `AIzaSy...`)
5. Pégala en tu `.env`:

```env
GEMINI_API_KEY=AIzaSyTu_Key_Aqui
```

6. Guarda y reinicia el servidor (`Ctrl+C` y luego `npm start`)

**Límites gratuitos:** 60 requests/minuto, 1500 requests/día. Más que suficiente.

### Opción B: Anthropic Claude (de pago)

Calidad ligeramente superior pero cuesta ~$0.001 por mensaje.

1. Ve a https://console.anthropic.com/
2. Crea una cuenta y agrega crédito
3. Genera una API key
4. Pégala en `.env`:

```env
ANTHROPIC_API_KEY=sk-ant-...
```

### Opción C: Sin IA (modo limitado)

Si no configuras ninguna, el bot funciona pero solo responde preguntas básicas predefinidas. No recomendado para producción.

---

## 📧 Configurar correo (opcional, para envío de reportes)

Solo necesario si quieres que los reportes se envíen automáticamente al responsable. **El chat funciona sin esto.**

### Para Gmail:

1. Activa la verificación en 2 pasos en tu Gmail
2. Genera una contraseña de aplicación: https://myaccount.google.com/apppasswords
3. Pégala en `.env`:

```env
SMTP_USER=tu-correo@gmail.com
SMTP_PASSWORD=la-contraseña-de-aplicación-16-chars
RESPONSIBLE_EMAIL=caarrieta@uv.mx
RESPONSIBLE_EMAIL_BACKUP=egamez@uv.mx
```

Sin SMTP configurado, los reportes solo se imprimen en consola (útil para desarrollo).

---

## 🧪 Ejemplos de uso

El bot maneja todos estos escenarios:

**Saludos:**
- "hola"
- "buenos días"
- "qué onda"

**Agradecimientos:**
- "gracias"
- "muchas gracias, me sirvió mucho"

**Despedidas:**
- "adiós"
- "nos vemos, gracias"

**Preguntas del trámite:**
- "¿cuáles son los requisitos?"
- "neta cuanto cuesta? 😅"
- "¿cómo deben ser las fotos digitales?"

**Casos de seguimiento (NUEVO en v2.1):**
- "Hola, mi trámite ingresó el 30 de enero y aún no me responden"
- "Llevo 3 meses esperando mi título"
- "El sistema no me deja subir mi foto"

En estos casos el bot:
- Valida la preocupación
- Da los tiempos oficiales
- Ofrece datos de contacto directo
- Sugiere generar un reporte formal

---

## 📁 Estructura

```
chatbot-uv/
├── backend/
│   ├── server.js              # Servidor Express + IA
│   ├── knowledgeBase.js       # Base de conocimiento oficial UV
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html             # Landing
    ├── chat.html              # Vista del chat
    └── js/
        └── chatbot.js         # Lógica del cliente
```

---

## 🔌 Endpoints

- `POST /api/chat` — Procesa mensaje del usuario
  - Body: `{ message: string, history: array }`
  - Response: `{ message: string, suggestIncident: boolean, mode: string }`

- `POST /api/incident` — Registra incidente
  - Body: `{ name, matricula, email, category, description }`
  - Response: `{ success, ticketId, message }`

- `GET /api/health` — Estado del sistema

---

## 📞 Contacto del trámite (oficial)

- 📞 228 842 1700 ext. 11768 (también: 11022, 12630, 11752, 11905)
- ✉️ caarrieta@uv.mx
- ✉️ egamez@uv.mx
- ✉️ mamedina@uv.mx
- 🌐 https://www.uv.mx/dgae/servicio-social-y-titulacion/

---

## 📄 Licencia

Proyecto desarrollado para la Universidad Veracruzana.
