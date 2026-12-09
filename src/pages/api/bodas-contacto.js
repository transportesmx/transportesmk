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


const emailShell = (eyebrow, title, intro, content, footer = true) => `
<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f1eb;font-family:Arial,Helvetica,sans-serif;color:#252321">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(intro)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1eb;padding:18px 8px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#fffdf9;border:1px solid #e8dfcf">
        <tr><td align="center" style="padding:24px 20px;background:#171717;border-bottom:5px solid #c6a04b">
          <img src="${LOGO_URL}" width="145" alt="Transportes MX" style="display:block;width:145px;max-width:70%;height:auto;margin:0 auto 10px;border:0">
          <div style="font-size:11px;letter-spacing:3px;color:#d8b75c;text-align:center">${eyebrow}</div>
          <h1 style="margin:9px 0 0;color:#fff;font-size:25px;line-height:1.25;font-weight:700;text-align:center">${title}</h1>
        </td></tr>
        <tr><td style="padding:20px 22px 22px">${content}</td></tr>
        ${footer ? `<tr><td style="padding:16px 20px;background:#171717;border-top:4px solid #c6a04b;color:#fff;text-align:center">
          <div style="font-size:13px;font-weight:bold;letter-spacing:.4px">TRANSPORTES MX</div>
          <div style="font-size:12px;line-height:1.9;color:#eee;margin-top:6px">
            <a href="https://transportesmx.org" style="color:#e1c16c;text-decoration:none">transportesmx.org</a><br>
            <a href="mailto:${ADMIN_EMAIL}" style="color:#e1c16c;text-decoration:none">${ADMIN_EMAIL}</a><br>
            <a href="tel:+524151393219" style="color:#fff;text-decoration:none">+52 415 139 3219</a><br>
            <span style="color:#cbbd9d">San Miguel de Allende · Guanajuato</span>
          </div>
        </td></tr>` : ""}
      </table>
      <div style="max-width:640px;padding:10px 8px 0;color:#8b867e;font-size:10px;line-height:1.5;text-align:center">Bodas Destino · Transporte y coordinación de invitados</div>
    </td></tr>
  </table>
</body></html>`;

const requestEntries = (data, isEnglish = false) => [
  [isEnglish ? "Couple / contact" : "Nombre / pareja", data.nombre],
  ["Wedding planner", data.planner || (isEnglish ? "Not provided" : "No indicado")],
  [isEnglish ? "Phone" : "Teléfono", data.telefonoCompleto || (isEnglish ? "Not provided" : "No indicado")],
  [isEnglish ? "Email" : "Correo electrónico", data.email],
  [isEnglish ? "Wedding date" : "Fecha de boda", data.fecha || (isEnglish ? "To be confirmed" : "Por confirmar")],
  [isEnglish ? "Approx. guests" : "Invitados aproximados", data.invitados || (isEnglish ? "To be confirmed" : "Por confirmar")],
  [isEnglish ? "Venue" : "Lugar del evento", data.lugar || (isEnglish ? "To be confirmed" : "Por confirmar")],
  [isEnglish ? "Requested services" : "Servicios solicitados", data.servicios.join(", ") || (isEnglish ? "To be defined" : "Por definir")],
  [isEnglish ? "Additional details" : "Detalles adicionales", data.detalles || (isEnglish ? "None" : "Sin comentarios")],
  
];

const detailTable = (entries, compact = false) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e7dfd2">
  ${entries.map(([label, value]) => `<tr>
    <th width="39%" valign="top" style="padding:${compact ? "9px 10px" : "11px 12px"};text-align:left;background:#f7f2e8;border-bottom:1px solid #e7dfd2;color:#37332c;font-size:${compact ? "12px" : "13px"};line-height:1.4;font-weight:700">${escapeHtml(label)}</th>
    <td valign="top" style="padding:${compact ? "9px 10px" : "11px 12px"};border-bottom:1px solid #e7dfd2;color:#302e2a;font-size:${compact ? "12px" : "13px"};line-height:1.5;white-space:pre-wrap;word-break:break-word">${escapeHtml(value)}</td>
  </tr>`).join("")}
</table>`;

function buildAdminEmail(data) {
  const entries = requestEntries(data);
  const emailLink = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(`Seguimiento de su solicitud de boda | Transportes MX`)}`;
  const phoneDigits = (data.telefonoCompleto || "").replace(/[^+0-9]/g, "");
  const content = `
    <p style="margin:0 0 8px;color:#a27b2e;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-align:center">NUEVO LEAD · BODAS DESTINO</p>
    <p style="margin:0 0 18px;color:#292621;font-size:15px;line-height:1.6;text-align:center">Entró una nueva solicitud desde el formulario de <strong>transportesmx.org</strong>. Revisa los datos y da seguimiento al cliente.</p>
    <div style="padding:10px 12px;margin:0 0 10px;background:#c6a04b;color:#171717;font-size:14px;font-weight:bold;text-align:center;border-radius:5px">RESUMEN DE LA SOLICITUD</div>
    ${detailTable(entries, true)}
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:18px"><tr>
      <td align="center" style="padding:4px"><a href="${emailLink}" style="display:inline-block;background:#a77d2d;color:#fff;text-decoration:none;font-size:13px;font-weight:bold;padding:12px 16px;border-radius:5px">Responder al cliente</a></td>
      ${phoneDigits ? `<td align="center" style="padding:4px"><a href="tel:${escapeHtml(phoneDigits)}" style="display:inline-block;background:#222;color:#fff;text-decoration:none;font-size:13px;font-weight:bold;padding:12px 16px;border-radius:5px">Llamar</a></td>` : ""}
    </tr></table>
    <p style="margin:18px 0 0;color:#777;font-size:11px;line-height:1.5;text-align:center">La respuesta desde Gmail debe dirigirse al correo del interesado indicado arriba (Reply-To).</p>`;
  return emailShell("BODAS DESTINO", "Nueva solicitud de boda", "Nueva solicitud de boda recibida", content);
}

function buildCustomerEmail(data) {
  const isEnglish = data.idioma === "en";
  const subject = isEnglish
    ? "We received your wedding transportation inquiry | Transportes MX"
    : "Recibimos su solicitud de boda | Transportes MX";
  const entries = requestEntries(data, isEnglish);
  const content = isEnglish
    ? `
      <p style="margin:0 0 16px;color:#a27b2e;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-align:center">REQUEST CONFIRMED</p>
      <p style="margin:0 0 15px;font-size:15px;line-height:1.7">Hello <strong>${escapeHtml(data.nombre)}</strong>,</p>
      <p style="margin:0 0 15px;font-size:14px;line-height:1.75">Thank you for contacting <strong>Transportes MX</strong> and considering us for your wedding transportation. We have successfully received your request. Our team will review the details and contact you to prepare a personalized proposal.</p>
      <div style="padding:12px 14px;margin:18px 0;background:#f7f2e8;border-left:4px solid #c6a04b;font-size:13px;line-height:1.55"><strong>Your request is registered.</strong><br>Please check the information below. If anything needs to be corrected, simply reply to this email.</div>
      <div style="margin:0 0 9px;color:#a27b2e;font-size:12px;font-weight:bold;letter-spacing:1px">YOUR REQUEST DETAILS</div>
      ${detailTable(entries, true)}
      <p style="margin:18px 0 0;font-size:14px;line-height:1.7">It will be a pleasure to help make your guests’ transportation comfortable, safe and well organized.</p>
      <p style="margin:14px 0 0;font-size:14px;line-height:1.6">Thank you for your trust.<br><strong>Transportes MX</strong></p>`
    : `
      <p style="margin:0 0 16px;color:#a27b2e;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-align:center">SOLICITUD CONFIRMADA</p>
      <p style="margin:0 0 15px;font-size:15px;line-height:1.7">Hola <strong>${escapeHtml(data.nombre)}</strong>,</p>
      <p style="margin:0 0 15px;font-size:14px;line-height:1.75">Muchas gracias por contactar a <strong>Transportes MX</strong> y considerarnos para el transporte de su boda. Hemos recibido correctamente su solicitud. Nuestro equipo revisará los detalles y se pondrá en contacto con usted para preparar una propuesta personalizada.</p>
      <div style="padding:12px 14px;margin:18px 0;background:#f7f2e8;border-left:4px solid #c6a04b;font-size:13px;line-height:1.55"><strong>Su solicitud quedó registrada.</strong><br>Revise la información que aparece a continuación. Si necesita corregir algún dato, puede responder directamente a este correo.</div>
      <div style="margin:0 0 9px;color:#a27b2e;font-size:12px;font-weight:bold;letter-spacing:1px">DATOS DE SU SOLICITUD</div>
      ${detailTable(entries, true)}
      <p style="margin:18px 0 0;font-size:14px;line-height:1.7">Será un gusto ayudarles a que el transporte de sus invitados sea cómodo, seguro y organizado.</p>
      <p style="margin:14px 0 0;font-size:14px;line-height:1.6">Gracias por su confianza.<br><strong>Transportes MX</strong></p>`;
  const html = emailShell(isEnglish ? "DESTINATION WEDDINGS" : "BODAS DESTINO", isEnglish ? "Thank you for contacting us" : "¡Gracias por contactarnos!", isEnglish ? "Your wedding inquiry has been received" : "Su solicitud de boda fue recibida", content);
  const text = `${isEnglish ? `Hello ${data.nombre},\n\nWe received your wedding transportation inquiry. Please review your submitted details below and reply to this email if anything needs to be corrected.` : `Hola ${data.nombre},\n\nRecibimos su solicitud de transporte para boda. Revise los datos que nos envió y responda a este correo si necesita corregir algo.`}\n\n${entries.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nTransportes MX\nhttps://transportesmx.org\n${ADMIN_EMAIL}`;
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
    metodoContacto: "Correo electrónico",
    idioma: body.idioma === "en" ? "en" : "es",
  };

  try {
    // Primero notifica al administrador con los datos completos y reply-to al interesado.
    const adminResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: [ADMIN_EMAIL],
      replyTo: data.email,
      subject: `💍Nueva solicitud de traslado boda💍 - ${data.nombre}`,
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
      replyTo: ADMIN_EMAIL,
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
