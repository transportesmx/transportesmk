// pages/api/bodas-contacto.js
// Endpoint exclusivo del formulario Bodas Destino.
// Reutiliza Resend y el remitente corporativo definido en el sistema actual de Transportes MX.

import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = "TransportesMX <reservas@transportesmx.org>";
const ADMIN_EMAIL = "contacto@transportesmx.org";
const LOGO_URL = "https://transportesmx.org/assets/logo.png";

const clean = (value, max = 3000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function buildAdminEmail(data) {
  const entries = [
    ["Nombre / pareja", data.nombre],
    ["Wedding planner", data.planner || "No indicado"],
    ["Teléfono", data.telefonoCompleto || "No indicado"],
    ["Correo electrónico", data.email],
    ["Fecha de boda", data.fecha || "Por confirmar"],
    ["Invitados aproximados", data.invitados || "Por confirmar"],
    ["Lugar del evento", data.lugar || "Por confirmar"],
    ["Servicios solicitados", data.servicios.join(", ") || "Por definir"],
    ["Detalles adicionales", data.detalles || "Sin comentarios"],
    ["Medio preferido de contacto", data.metodoContacto],
  ];

  const rows = entries.map(([label, value]) => `
    <tr>
      <th style="width:34%;padding:13px 15px;text-align:left;vertical-align:top;background:#FCE4EF;border-bottom:1px solid #F5A9CB;font-size:14px;font-weight:600">${escapeHtml(label)}</th>
      <td style="padding:13px 15px;vertical-align:top;border-bottom:1px solid #F5A9CB;font-size:14px;line-height:1.55;white-space:pre-wrap">${escapeHtml(value)}</td>
    </tr>`).join("");

  return `
  <div style="margin:0;padding:24px;background:#FFF8FA;font-family:Arial,Helvetica,sans-serif;color:#242322">
    <div style="max-width:700px;margin:0 auto;background:#fff;border:1px solid #F5A9CB">
      <div style="padding:22px 26px;background:#222;color:#fff;border-bottom:4px solid #E83E82">
        <img src="${LOGO_URL}" alt="Transportes MX" style="display:block;max-width:150px;max-height:45px;margin-bottom:14px">
        <div style="font-size:11px;letter-spacing:2px;color:#F5A9CB">BODAS DESTINO</div>
        <h1 style="font-size:23px;line-height:1.3;margin:8px 0 0">Nueva solicitud de boda</h1>
      </div>
      <div style="padding:24px 26px">
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6">Se recibió una nueva solicitud desde el formulario de bodas de transportesmx.org.</p>
        <table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #F5A9CB">${rows}</table>
        <p style="margin:22px 0 0;font-size:12px;color:#777">Transportes MX · Solicitud recibida desde el sitio web</p>
      </div>
    </div>
  </div>`;
}

function buildCustomerEmail(data) {
  const isEnglish = data.idioma === "en";
  const subject = isEnglish
    ? "Thank you for contacting Transportes MX"
    : "Gracias por contactar a Transportes MX";

  const html = isEnglish
    ? `
      <div style="font-family:Arial,Helvetica,sans-serif;color:#242322;max-width:620px;margin:0 auto;border:1px solid #F5A9CB">
        <div style="background:#222;color:#fff;padding:24px;border-bottom:4px solid #E83E82">
          <img src="${LOGO_URL}" alt="Transportes MX" style="display:block;max-width:150px;max-height:45px;margin-bottom:14px">
          <h1 style="font-size:23px;margin:0">Thank you for contacting us!</h1>
        </div>
        <div style="padding:25px;line-height:1.7;font-size:15px">
          <p>Hello ${escapeHtml(data.nombre)},</p>
          <p>Thank you for contacting <strong>Transportes MX</strong> and considering us for your wedding guest transportation.</p>
          <p>We have received your inquiry. Our team will review the information and get in touch with you as soon as possible to assist you and prepare a personalized proposal.</p>
          <p>It will be our pleasure to help make your guests' transportation comfortable, safe and well organized.</p>
          <p>Thank you for your trust.</p>
          <p style="margin-top:24px"><strong>Transportes MX</strong><br><a href="https://transportesmx.org" style="color:#E83E82">transportesmx.org</a><br><a href="mailto:${ADMIN_EMAIL}" style="color:#E83E82">${ADMIN_EMAIL}</a></p>
        </div>
      </div>`
    : `
      <div style="font-family:Arial,Helvetica,sans-serif;color:#242322;max-width:620px;margin:0 auto;border:1px solid #F5A9CB">
        <div style="background:#222;color:#fff;padding:24px;border-bottom:4px solid #E83E82">
          <img src="${LOGO_URL}" alt="Transportes MX" style="display:block;max-width:150px;max-height:45px;margin-bottom:14px">
          <h1 style="font-size:23px;margin:0">¡Gracias por contactarnos!</h1>
        </div>
        <div style="padding:25px;line-height:1.7;font-size:15px">
          <p>Hola ${escapeHtml(data.nombre)},</p>
          <p>Muchas gracias por contactar a <strong>Transportes MX</strong> y por considerarnos para el transporte de los invitados de su boda.</p>
          <p>Hemos recibido correctamente su solicitud. Nuestro equipo revisará la información y, tan pronto como nos sea posible, nos pondremos en contacto con usted para atender sus necesidades y preparar una propuesta personalizada.</p>
          <p>Será un gusto ayudarles a que el transporte de sus invitados sea cómodo, seguro y organizado.</p>
          <p>Gracias por confiar en nosotros.</p>
          <p style="margin-top:24px"><strong>Transportes MX</strong><br><a href="https://transportesmx.org" style="color:#E83E82">transportesmx.org</a><br><a href="mailto:${ADMIN_EMAIL}" style="color:#E83E82">${ADMIN_EMAIL}</a></p>
        </div>
      </div>`;

  const text = isEnglish
    ? `Hello ${data.nombre},\n\nThank you for contacting Transportes MX. We have received your wedding inquiry and will contact you as soon as possible to assist you and prepare a personalized proposal.\n\nTransportes MX\nhttps://transportesmx.org\n${ADMIN_EMAIL}`
    : `Hola ${data.nombre},\n\nMuchas gracias por contactar a Transportes MX. Hemos recibido su solicitud de boda y tan pronto como nos sea posible nos pondremos en contacto para atenderle y preparar una propuesta personalizada.\n\nTransportes MX\nhttps://transportesmx.org\n${ADMIN_EMAIL}`;

  return { subject, html, text };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido." });
  }

  if (!resend) {
    console.error("[Bodas Email] RESEND_API_KEY no está configurada.");
    return res.status(500).json({ error: "El servicio de correo no está configurado. Contacte al administrador." });
  }

  const body = req.body || {};
  const nombre = clean(body.nombre, 180);
  const email = clean(body.email, 254).toLowerCase();
  const codigoPais = clean(body.codigoPais, 30);
  const lada = codigoPais.split("|")[1] || "";
  const telefono = clean(body.telefono, 80);
  const telefonoCompleto = `${lada} ${telefono}`.trim();
  const servicios = Array.isArray(body.servicios)
    ? body.servicios.map((item) => clean(item, 180)).filter(Boolean).slice(0, 30)
    : [];

  if (!nombre || !validEmail(email)) {
    return res.status(400).json({
      error: body.idioma === "en"
        ? "Please enter your name and a valid email address."
        : "Por favor indique su nombre y un correo electrónico válido.",
    });
  }

  const data = {
    nombre,
    planner: clean(body.planner, 180),
    email,
    telefonoCompleto,
    fecha: clean(body.fecha, 60),
    invitados: clean(body.invitados, 60),
    lugar: clean(body.lugar, 500),
    servicios,
    detalles: clean(body.detalles, 4000),
    metodoContacto: body.metodoContacto === "whatsapp" ? "WhatsApp" : "Correo electrónico",
    idioma: body.idioma === "en" ? "en" : "es",
  };

  try {
    // Primero notifica al administrador con los datos completos y reply-to al interesado.
    const adminResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: [ADMIN_EMAIL],
      replyTo: { email: data.email, name: data.nombre },
      subject: `💍💍 Nueva solicitud de boda - ${data.nombre}`,
      html: buildAdminEmail(data),
      text: [
        "NUEVA SOLICITUD DE BODA - TRANSPORTES MX",
        `Nombre: ${data.nombre}`,
        `Wedding planner: ${data.planner || "No indicado"}`,
        `Teléfono: ${data.telefonoCompleto || "No indicado"}`,
        `Correo: ${data.email}`,
        `Fecha: ${data.fecha || "Por confirmar"}`,
        `Invitados: ${data.invitados || "Por confirmar"}`,
        `Lugar: ${data.lugar || "Por confirmar"}`,
        `Servicios: ${data.servicios.join(", ") || "Por definir"}`,
        `Detalles: ${data.detalles || "Sin comentarios"}`,
        `Medio preferido: ${data.metodoContacto}`,
      ].join("\n"),
    });

    if (adminResult?.error) {
      console.error("[Bodas Email] Error al notificar administrador:", adminResult.error);
      return res.status(502).json({ error: "No fue posible enviar la solicitud. Inténtelo más tarde." });
    }

    // Confirmación independiente al cliente, en el idioma del formulario.
    const customer = buildCustomerEmail(data);
    const customerResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: [data.email],
      replyTo: { email: ADMIN_EMAIL, name: "Transportes MX" },
      subject: customer.subject,
      html: customer.html,
      text: customer.text,
    });

    if (customerResult?.error) {
      console.error("[Bodas Email] Solicitud recibida; falló confirmación al cliente:", customerResult.error);
      return res.status(502).json({ error: "La solicitud llegó al administrador, pero no pudimos enviar la confirmación al correo indicado. Revise la dirección e inténtelo nuevamente." });
    }

    console.info("[Bodas Email] Solicitud y confirmación enviadas", {
      adminId: adminResult?.data?.id,
      customerId: customerResult?.data?.id,
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("[Bodas Email] Error de Resend:", error?.message || error);
    return res.status(502).json({ error: "Error al enviar los correos. Inténtelo nuevamente." });
  }
}
