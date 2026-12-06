const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "478471898902-gptbk1v4jl3kabcgmqe4lv7sh0mrn4g1.apps.googleusercontent.com";
const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.events";
const ENDPOINT = "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all";

function waitForGoogle(timeout = 10000) {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve();
    const started = Date.now();
    const timer = setInterval(() => {
      if (window.google?.accounts?.oauth2) { clearInterval(timer); resolve(); }
      else if (Date.now() - started >= timeout) { clearInterval(timer); reject(new Error("No se pudo cargar Google Identity Services. Revisa tu conexión e inténtalo nuevamente.")); }
    }, 100);
  });
}

async function getAccessToken() {
  await waitForGoogle();
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: CALENDAR_SCOPE,
      callback: (response) => response?.access_token ? resolve(response.access_token) : reject(new Error(response?.error_description || response?.error || "No se pudo autorizar Google Calendar.")),
      error_callback: () => reject(new Error("No se pudo abrir la autorización de Google. Permite ventanas emergentes e inténtalo nuevamente."))
    });
    client.requestAccessToken({ prompt: "consent" });
  });
}

export async function crearEntrevistaGoogle({ candidato, correoCandidato, correoEvaluador, fecha, duracionMinutos = 30, cargo, solicitudId }) {
  if (!fecha) throw new Error("Selecciona la fecha y hora de la entrevista.");
  const inicio = new Date(fecha);
  if (Number.isNaN(inicio.getTime()) || inicio <= new Date()) throw new Error("La entrevista debe programarse para una fecha futura.");
  const accessToken = await getAccessToken();
  const fin = new Date(inicio.getTime() + duracionMinutos * 60000);
   
  const clave = new TextEncoder().encode(JSON.stringify([String(solicitudId), inicio.toISOString(), correoCandidato || ""]));
  const hash = await crypto.subtle.digest("SHA-256", clave);
  const eventId = "a" + Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
  const evento = {
    id: eventId,
    summary: `Entrevista psicolaboral · ${candidato}`,
    description: `AquaSelect · Solicitud #${solicitudId}\nCandidato: ${candidato}\nCargo: ${cargo}\nEntrevista coordinada desde AquaSelect.`,
    start: { dateTime: inicio.toISOString() },
    end: { dateTime: fin.toISOString() },
    attendees: [...new Set([correoCandidato, correoEvaluador].filter(Boolean))].map(email => ({ email })),
    conferenceData: { createRequest: { requestId: eventId, conferenceSolutionKey: { type: "hangoutsMeet" } } },
    reminders: { useDefault: false, overrides: [{ method: "email", minutes: 1440 }, { method: "popup", minutes: 15 }] }
  };
  let response = await fetch(ENDPOINT, { method: "POST", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }, body: JSON.stringify(evento) });
  if (response.status === 409) {
    response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, { headers: { Authorization: `Bearer ${accessToken}` } });
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Google Calendar rechazó la creación de la entrevista.");
  if (!data.id || data.status === "cancelled") throw new Error("Google Calendar no confirmó un evento activo.");
  return { eventId: data.id, htmlLink: data.htmlLink, meetLink: data.hangoutLink || data.conferenceData?.entryPoints?.find((entry) => entry.entryPointType === "video")?.uri || "", fechaInicio: inicio.toISOString(), fechaFin: fin.toISOString() };
}
