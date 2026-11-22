import express from "express";
import cors from "cors";
import { Resend } from "resend";

const app = express();
const port = Number(process.env.PORT || 3001);
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({ origin: frontendUrl }));
app.use(express.json({ limit: "20kb" }));

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "AquaSelect notifications" });
});

app.post("/api/postular", async (req, res) => {
  const {
    nombre,
    correo,
    telefono,
    cargo,
    familia,
    ubicacion,
    modalidad,
    motivacion = ""
  } = req.body || {};

  const camposObligatorios = [nombre, correo, telefono, cargo, familia];
  if (camposObligatorios.some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ error: "Faltan datos obligatorios de la postulación." });
  }

  const correoNormalizado = correo.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoNormalizado)) {
    return res.status(400).json({ error: "El correo del postulante no es válido." });
  }

  if (!process.env.RESEND_API_KEY || !process.env.CORREO_NOTIFICACIONES) {
    console.error("Falta configurar RESEND_API_KEY o CORREO_NOTIFICACIONES en .env");
    return res.status(503).json({
      error: "El servicio de notificaciones no está configurado. Contacta al equipo de reclutamiento."
    });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const fecha = new Intl.DateTimeFormat("es-CL", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "America/Santiago"
    }).format(new Date());

    const safe = {
      nombre: escapeHtml(nombre.trim()),
      correo: escapeHtml(correoNormalizado),
      telefono: escapeHtml(telefono.trim()),
      cargo: escapeHtml(cargo.trim()),
      familia: escapeHtml(familia.trim()),
      ubicacion: escapeHtml(typeof ubicacion === "string" ? ubicacion.trim() : "No informada"),
      modalidad: escapeHtml(typeof modalidad === "string" ? modalidad.trim() : "No informada"),
      motivacion: escapeHtml(typeof motivacion === "string" && motivacion.trim() ? motivacion.trim() : "No ingresó comentarios.")
    };

    const { data, error } = await resend.emails.send({
      from: `AquaSelect <${process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"}>`,
      to: [process.env.CORREO_NOTIFICACIONES],
      subject: `Nueva postulación: ${cargo.trim()}`,
      text: [
        "Se recibió una nueva postulación en AquaSelect.",
        "",
        `Postulante: ${nombre.trim()}`,
        `Correo: ${correoNormalizado}`,
        `Teléfono: ${telefono.trim()}`,
        `Vacante: ${cargo.trim()}`,
        `Familia de cargo: ${familia.trim()}`,
        `Ubicación: ${ubicacion || "No informada"}`,
        `Modalidad: ${modalidad || "No informada"}`,
        `Motivación: ${motivacion || "No ingresó comentarios."}`,
        `Fecha: ${fecha}`
      ].join("\n"),
      html: `
        <div style="font-family:Arial,sans-serif;color:#16324f;max-width:640px;margin:0 auto">
          <h2 style="color:#1769aa">Nueva postulación recibida</h2>
          <p>Se ha recibido una nueva postulación a través del portal de empleos de AquaSelect.</p>
          <table style="border-collapse:collapse;width:100%">
            <tbody>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Postulante</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.nombre}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Correo</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.correo}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Teléfono</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.telefono}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Vacante</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.cargo}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Familia de cargo</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.familia}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Ubicación</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.ubicacion}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Modalidad</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.modalidad}</td></tr>
              <tr><td style="padding:9px;border-bottom:1px solid #e5edf4"><strong>Motivación</strong></td><td style="padding:9px;border-bottom:1px solid #e5edf4">${safe.motivacion}</td></tr>
              <tr><td style="padding:9px"><strong>Fecha</strong></td><td style="padding:9px">${escapeHtml(fecha)}</td></tr>
            </tbody>
          </table>
          <p style="margin-top:24px;color:#61758a;font-size:12px">Aviso automático del portal de empleos AquaSelect.</p>
        </div>
      `
    });

    if (error) {
      console.error("Resend no pudo enviar el aviso:", error.message);
      return res.status(502).json({
        error: "No se pudo enviar el aviso por correo. Revisa la configuración de Resend e inténtalo nuevamente."
      });
    }

    return res.json({ ok: true, messageId: data?.id });
  } catch (error) {
    console.error("Error al enviar correo de postulación:", error);
    return res.status(500).json({
      error: "Ocurrió un error al enviar el aviso de postulación."
    });
  }
});

app.listen(port, () => {
  console.log(`Servidor de notificaciones AquaSelect activo en http://localhost:${port}`);
});
