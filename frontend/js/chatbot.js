/**
 * Chatbot UV — Lógica del cliente
 * Universidad Veracruzana - Asistente Virtual de Titulación
 * Adaptado al diseño con Tailwind/Stitch
 */

(() => {
  "use strict";

  const API_BASE = window.location.origin;

  const state = {
    conversationTone: null,
    isTyping: false,
    history: [] // Historial de la conversación (para que el bot mantenga contexto)
  };

  const els = {
    chatWindow: document.getElementById("chatWindow"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
    btnSend: document.getElementById("btnSend"),
    btnReport: document.getElementById("btnReport"),
    btnReportTop: document.getElementById("btnReportTop"),
    charCount: document.getElementById("charCount"),
    incidentModal: document.getElementById("incidentModal"),
    btnCloseModal: document.getElementById("btnCloseModal"),
    btnCancelModal: document.getElementById("btnCancelModal"),
    incidentForm: document.getElementById("incidentForm"),
    btnSubmitIncident: document.getElementById("btnSubmitIncident"),
    btnText: document.getElementById("btnText"),
    btnSpinner: document.getElementById("btnSpinner"),
    descInput: document.getElementById("incidentDescription"),
    descCount: document.getElementById("descCount"),
    toastContainer: document.getElementById("toastContainer"),
    btnMobileMenu: document.getElementById("btnMobileMenu"),
    mobileMenu: document.getElementById("mobileMenu")
  };

  // ============================================================
  // INIT
  // ============================================================
  function init() {
    if (!els.chatForm) return; // no estamos en chat.html
    bindEvents();
    showWelcomeMessage();

    // Si entró por #incident, abre el modal
    if (window.location.hash === "#incident") {
      setTimeout(openIncidentModal, 600);
    }
  }

  function bindEvents() {
    els.chatForm.addEventListener("submit", handleChatSubmit);
    els.chatInput.addEventListener("input", () => {
      const len = els.chatInput.value.length;
      els.charCount.textContent = len;
      els.charCount.style.color = len > 450 ? "#ba1a1a" : "";
    });

    if (els.btnReport) els.btnReport.addEventListener("click", openIncidentModal);
    if (els.btnReportTop) els.btnReportTop.addEventListener("click", openIncidentModal);

    els.btnCloseModal.addEventListener("click", closeIncidentModal);
    els.btnCancelModal.addEventListener("click", closeIncidentModal);
    els.incidentModal.addEventListener("click", (e) => {
      if (e.target === els.incidentModal) closeIncidentModal();
    });
    els.incidentForm.addEventListener("submit", handleIncidentSubmit);

    els.descInput.addEventListener("input", () => {
      els.descCount.textContent = els.descInput.value.length;
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.incidentModal.classList.contains("hidden")) {
        closeIncidentModal();
      }
    });

    if (els.btnMobileMenu && els.mobileMenu) {
      els.btnMobileMenu.addEventListener("click", () =>
        els.mobileMenu.classList.toggle("hidden")
      );
    }
  }

  // ============================================================
  // BIENVENIDA
  // ============================================================
  function showWelcomeMessage() {
    const hour = new Date().getHours();
    let greeting = "Hola";
    if (hour < 12) greeting = "Buenos días";
    else if (hour < 19) greeting = "Buenas tardes";
    else greeting = "Buenas noches";

    setTimeout(() => {
      addBotMessage({
        text: `${greeting} 👋 Soy el Asistente Virtual de la Oficialía Mayor. Estoy aquí para resolver tus dudas sobre el trámite de **Expedición de Título, Diploma y Grado Académico**.\n\n¿En qué puedo ayudarte hoy?`,
        time: getTime(),
        suggestions: [
          "¿Cuáles son los requisitos?",
          "¿Cuánto cuesta el trámite?",
          "¿Cómo deben ser las fotos?"
        ]
      });
    }, 300);
  }

  // ============================================================
  // ENVÍO DE MENSAJES
  // ============================================================
  async function handleChatSubmit(e) {
    e.preventDefault();
    const message = els.chatInput.value.trim();
    if (!message || state.isTyping) return;

    addUserMessage(message);
    // Guardar en el historial
    state.history.push({ role: "user", content: message });
    els.chatInput.value = "";
    els.charCount.textContent = "0";
    showTypingIndicator();

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          // Enviar el historial sin el último mensaje del usuario (ya está en `message`)
          history: state.history.slice(0, -1)
        })
      });

      const data = await response.json();
      hideTypingIndicator();

      if (data.error) {
        addBotMessage({ text: `❌ ${data.error}`, time: getTime() });
        return;
      }

      // Guardar respuesta en historial
      state.history.push({ role: "assistant", content: data.message });

      // Render del mensaje (con o sin botón de incidente)
      addBotMessage({
        text: data.message,
        time: getTime(),
        showIncidentButton: data.suggestIncident === true
      });
    } catch (err) {
      hideTypingIndicator();
      console.error(err);
      addBotMessage({
        text: "Lo siento, ocurrió un error al procesar tu mensaje. ¿Puedes intentar de nuevo?",
        time: getTime()
      });
    }
  }

  // ============================================================
  // CONSTRUCCIÓN DE MENSAJES
  // ============================================================
  function addUserMessage(text) {
    // Sin avatar de perfil — solo la burbuja alineada a la derecha
    const wrap = document.createElement("div");
    wrap.className = "msg-anim flex gap-3 max-w-[85%] ml-auto justify-end";
    wrap.innerHTML = `
      <div class="space-y-2 text-right">
        <div class="bg-primary-container p-4 rounded-l-xl rounded-br-xl shadow-sm text-white">
          <p class="text-body-md">${escapeHtml(text)}</p>
        </div>
        <span class="text-body-sm text-outline mr-1">${getTime()}</span>
      </div>
    `;
    els.chatWindow.appendChild(wrap);
    scrollToBottom();
  }

  function addBotMessage(opts) {
    const { text, time, links, suggestions, showIncidentButton } = opts;

    const wrap = document.createElement("div");
    wrap.className = "msg-anim space-y-3";

    // Burbuja del bot con avatar de robot (NO foto de persona)
    const bubble = document.createElement("div");
    bubble.className = "flex gap-3 max-w-[85%]";
    bubble.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-surface-container flex-shrink-0 flex items-center justify-center mt-1">
        <span class="material-symbols-outlined text-primary text-sm">smart_toy</span>
      </div>
      <div class="space-y-2 flex-1">
        <div class="bg-white border border-outline-variant/40 p-4 rounded-r-xl rounded-bl-xl shadow-sm">
          <p class="text-body-md text-on-surface">${formatMessage(text)}</p>
        </div>
        <span class="text-body-sm text-outline ml-1">${time}</span>
      </div>
    `;
    wrap.appendChild(bubble);

    // Links
    if (links && links.length > 0) {
      const linksWrap = document.createElement("div");
      linksWrap.className = "ml-11 space-y-2";
      links.forEach(link => {
        const a = document.createElement("a");
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener";
        a.className = "inline-flex items-center gap-2 px-4 py-2 bg-primary-fixed text-on-primary-fixed rounded-xl text-sm font-semibold hover:bg-primary hover:text-white transition-all border border-primary/20";
        a.innerHTML = `<span class="material-symbols-outlined text-sm">open_in_new</span> ${escapeHtml(link.text)}`;
        linksWrap.appendChild(a);
      });
      wrap.appendChild(linksWrap);
    }

    // Sugerencias (chips)
    if (suggestions && suggestions.length > 0) {
      const sWrap = document.createElement("div");
      sWrap.className = "flex flex-wrap gap-2 ml-11";
      suggestions.forEach(s => {
        const btn = document.createElement("button");
        btn.className = "px-4 py-2 bg-white border border-primary text-primary rounded-full font-label-md hover:bg-secondary hover:text-white hover:border-secondary transition-all cursor-pointer text-sm";
        btn.textContent = s;
        btn.addEventListener("click", () => {
          els.chatInput.value = s;
          handleChatSubmit(new Event("submit"));
        });
        sWrap.appendChild(btn);
      });
      wrap.appendChild(sWrap);
    }

    // Botón de incidente
    if (showIncidentButton) {
      const ibWrap = document.createElement("div");
      ibWrap.className = "ml-11";
      const btn = document.createElement("button");
      btn.className = "inline-flex items-center gap-2 px-5 py-2.5 bg-error text-white rounded-xl font-semibold hover:brightness-110 active:scale-95 transition-all shadow-md";
      btn.innerHTML = `<span class="material-symbols-outlined">report_problem</span> Abrir formulario de reporte`;
      btn.addEventListener("click", openIncidentModal);
      ibWrap.appendChild(btn);
      wrap.appendChild(ibWrap);
    }

    els.chatWindow.appendChild(wrap);
    scrollToBottom();
  }

  // ============================================================
  // TYPING INDICATOR
  // ============================================================
  function showTypingIndicator() {
    state.isTyping = true;
    els.btnSend.disabled = true;

    const div = document.createElement("div");
    div.id = "typingIndicator";
    div.className = "msg-anim flex gap-3 max-w-[85%] items-center";
    div.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-surface-container flex-shrink-0 flex items-center justify-center">
        <span class="material-symbols-outlined text-primary text-sm">smart_toy</span>
      </div>
      <div class="flex gap-1.5 p-3 bg-white border border-outline-variant/40 rounded-full shadow-sm">
        <div class="w-2 h-2 bg-secondary rounded-full animate-bounce"></div>
        <div class="w-2 h-2 bg-secondary rounded-full animate-bounce" style="animation-delay:0.2s"></div>
        <div class="w-2 h-2 bg-secondary rounded-full animate-bounce" style="animation-delay:0.4s"></div>
      </div>
    `;
    els.chatWindow.appendChild(div);
    scrollToBottom();
  }

  function hideTypingIndicator() {
    state.isTyping = false;
    els.btnSend.disabled = false;
    const ind = document.getElementById("typingIndicator");
    if (ind) ind.remove();
  }

  // ============================================================
  // MODAL
  // ============================================================
  function openIncidentModal() {
    els.incidentModal.classList.remove("hidden");
    els.incidentModal.classList.add("flex");
    setTimeout(() => document.getElementById("incidentName")?.focus(), 100);
  }

  function closeIncidentModal() {
    els.incidentModal.classList.add("hidden");
    els.incidentModal.classList.remove("flex");
  }

  async function handleIncidentSubmit(e) {
    e.preventDefault();

    const name = document.getElementById("incidentName").value.trim();
    const matricula = document.getElementById("incidentMatricula").value.trim();
    const email = document.getElementById("incidentEmail").value.trim();
    const category = document.getElementById("incidentCategory").value;
    const description = els.descInput.value.trim();

    if (!name || !matricula || !email || !description) {
      showToast("Completa todos los campos obligatorios", "error");
      return;
    }

    els.btnText.textContent = "Enviando...";
    els.btnSpinner.classList.remove("hidden");
    els.btnSubmitIncident.disabled = true;

    try {
      const response = await fetch(`${API_BASE}/api/incident`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, matricula, email, category, description })
      });

      const data = await response.json();
      if (data.success) {
        showToast(`✅ Reporte enviado. Folio: ${data.ticketId}`, "success");
        closeIncidentModal();
        els.incidentForm.reset();
        els.descCount.textContent = "0";
        addBotMessage({
          text: `✅ ¡Listo, ${name}! Tu reporte fue enviado al responsable.\n\n**Folio de seguimiento:** ${data.ticketId}\n\nRecibirás una copia de confirmación en tu correo (${email}). El responsable se pondrá en contacto contigo a la brevedad.`,
          time: getTime()
        });
      } else {
        showToast(data.error || "Error al enviar el reporte", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error de conexión. Intenta de nuevo.", "error");
    } finally {
      els.btnText.textContent = "Enviar reporte";
      els.btnSpinner.classList.add("hidden");
      els.btnSubmitIncident.disabled = false;
    }
  }

  // ============================================================
  // TOAST
  // ============================================================
  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    const colors = {
      success: "bg-secondary border-secondary",
      error: "bg-error border-error",
      info: "bg-primary border-primary"
    };
    const icon = type === "success" ? "check_circle" : type === "error" ? "error" : "info";
    toast.className = `toast flex items-center gap-3 ${colors[type] || colors.info} text-white px-5 py-3 rounded-xl shadow-xl border-l-4 min-w-[260px]`;
    toast.innerHTML = `<span class="material-symbols-outlined">${icon}</span> <span class="text-sm font-medium">${escapeHtml(message)}</span>`;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = "toastOut 0.3s forwards";
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ============================================================
  // UTILS
  // ============================================================
  function formatMessage(text) {
    let f = escapeHtml(text);

    // Enlaces Markdown: [texto](url) → <a>
    f = f.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener" class="text-primary underline hover:text-secondary font-semibold">$1</a>'
    );

    // Negritas: **texto** → <strong>
    f = f.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

    // Itálicas: *texto* → <em> (solo si no son parte de **)
    f = f.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");

    // Listas: líneas que empiezan con "- " → bullets
    f = f.replace(
      /(^|<br>)- (.+?)(?=<br>|$)/g,
      '$1<span class="block pl-4 relative before:content-[\'•\'] before:absolute before:left-0 before:text-primary">$2</span>'
    );

    // Saltos de línea
    f = f.replace(/\n/g, "<br>");
    return f;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function getTime() {
    return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      els.chatWindow.scrollTop = els.chatWindow.scrollHeight;
    });
  }

  // ============================================================
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
