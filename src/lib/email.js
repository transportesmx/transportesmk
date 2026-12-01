/**
 * Envío de emails transaccionales con Resend
 * Envía confirmación con Hoja de Servicio y Banner PDF
 * al cliente y al dueño.
 * Soporta español (es) e inglés (en).
 */

import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = 'TransportesMX <reservas@transportesmx.org>';
const OWNER_EMAIL = 'contacto@transportesmx.org';
const LOGO_URL = 'https://transportesmx.org/assets/logo.png';

const emailLabels = {
  es: {
    tagline: 'Tu traslado de confianza',
    confirmed: '¡Reserva Confirmada!',
    reservaNum: 'Reserva',
    origin: 'Origen',
    destination: 'Destino',
    dateTime: 'Fecha y hora',
    vehicle: 'Vehículo',
    passengers: 'Pasajeros',
    tripType: 'Tipo',
    roundTrip: 'Ida y vuelta',
    oneWay: 'Sencillo',
    returnLabel: 'Regreso',
    totalPaid: '💰 Servicio Pagado',
    driverTitle: '¿Cómo encuentro al chófer?',
    driverInstructions: 'Su conductor estará esperándolo en la sala de espera con un cartel con su nombre.',
    calendarTitle: 'Agrega tu servicio a tu calendario',
    calendarNote: 'Descarga la cita para guardar la fecha, hora y ruta de tu traslado.',
    calendarFile: 'Cita de calendario (.ics)',
    pdfNote: '📎 Se adjuntan tu hoja de servicio y tu banner de pasajeros en PDF.',
    contactNote: 'Cualquier duda contáctanos por WhatsApp:',
    footerCompany: 'Grupo Turistico MX S. de R.L. de C.V.',
    footerLocation: 'San Miguel de Allende, GTO',
    subjectConfirm: '✅ Reserva confirmada',
    subjectOwner: '🚗 Nueva reserva',
    ownerTitle: '🚗 Nueva Reserva Pagada',
    ownerPanel: 'Panel de reservas',
    ownerClient: 'Cliente',
    ownerEmail: 'Email',
    ownerPhone: 'Teléfono',
    ownerRoute: 'Ruta',
    ownerDate: 'Fecha',
    ownerVehicle: 'Vehículo',
    ownerPax: 'PAX',
    ownerTotal: 'Total',
    ownerDistance: 'Distancia',
    ownerFooter: 'TransportesMX · Panel de administración',
  },

  en: {
    tagline: 'Your trusted transfer service',
    confirmed: 'Booking Confirmed!',
    reservaNum: 'Booking',
    origin: 'Pickup',
    destination: 'Destination',
    dateTime: 'Date & time',
    vehicle: 'Vehicle',
    passengers: 'Passengers',
    tripType: 'Type',
    roundTrip: 'Round trip',
    oneWay: 'One way',
    returnLabel: 'Return',
    totalPaid: '💰 Service Paid',
    driverTitle: 'How do I find my driver?',
    driverInstructions: 'Your driver will be waiting for you in the waiting area with a sign showing your name.',
    calendarTitle: 'Add your service to your calendar',
    calendarNote: 'Download the appointment to save your transfer date, time and route.',
    calendarFile: 'Calendar appointment (.ics)',
    pdfNote: '📎 Your service sheet and passenger banner are attached as PDFs.',
    contactNote: 'Any questions? Contact us via WhatsApp:',
    footerCompany: 'Grupo Turistico MX S. de R.L. de C.V.',
    footerLocation: 'San Miguel de Allende, GTO',
    subjectConfirm: '✅ Booking confirmed',
    subjectOwner: '🚗 New booking',
    ownerTitle: '🚗 New Paid Booking',
    ownerPanel: 'Bookings panel',
    ownerClient: 'Client',
    ownerEmail: 'Email',
    ownerPhone: 'Phone',
    ownerRoute: 'Route',
    ownerDate: 'Date',
    ownerVehicle: 'Vehicle',
    ownerPax: 'PAX',
    ownerTotal: 'Total',
    ownerDistance: 'Distance',
    ownerFooter: 'TransportesMX · Admin panel',
  },
};

/**
 * HTML del email de confirmación al cliente
 */
function htmlConfirmacion(reserva, lang = 'es') {
  const t = emailLabels[lang] || emailLabels.es;
  const precioFormateado = `$${Number(reserva.precioTotal).toLocaleString('es-MX')} MXN`;
  const esRedondo = reserva.tipoViaje === 'redondo' && reserva.fechaRegreso;
  const folio = (reserva.id || 'N/A').toString().slice(0, 8);

  const cell = (label, value) => `
    <td width="50%" valign="top" style="padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.07);">
      <div style="font-size:10px;line-height:1.3;color:#9ca3af;text-transform:uppercase;letter-spacing:.7px;">${label}</div>
      <div style="margin-top:4px;font-size:13px;line-height:1.45;color:#fff;font-weight:600;">${value || '—'}</div>
    </td>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.confirmed} - TransportesMX</title>
</head>
<body style="margin:0;padding:0;background:#0f0f15;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#fff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f15;padding:16px 8px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#1a1a24;border:1px solid #30303b;border-radius:14px;overflow:hidden;">
        <tr>
          <td align="center" style="padding:18px 20px;background:#101d32;border-bottom:1px solid #344054;">
            <img src="${LOGO_URL}" alt="TransportesMX" width="126" style="display:block;width:126px;max-width:100%;height:auto;margin:0 auto 5px;">
            <div style="font-size:11px;color:#b8c2d1;letter-spacing:.4px;">${t.tagline}</div>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:18px 18px 12px;">
            <div style="width:42px;height:42px;line-height:42px;border-radius:50%;background:#059669;color:#fff;font-size:25px;font-weight:700;text-align:center;margin:0 auto 9px;">✓</div>
            <div style="font-size:21px;line-height:1.25;font-weight:700;color:#fff;">${t.confirmed}</div>
            <div style="margin-top:5px;font-size:12px;color:#a1a1aa;">${t.reservaNum} #${folio}</div>
          </td>
        </tr>

        <tr><td style="padding:0 16px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#202532;border:1px solid #343b49;border-radius:10px;">
            <tr><td style="padding:12px 14px 7px;">
              <div style="font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:.8px;"><span style="color:#22c55e;font-size:15px;">●</span> ${t.origin}</div>
              <div style="margin-top:3px;font-size:14px;font-weight:600;color:#fff;line-height:1.4;">${reserva.origen || '—'}</div>
            </td></tr>
            <tr><td style="padding:0 14px;color:#64748b;font-size:12px;">↓</td></tr>
            <tr><td style="padding:5px 14px 12px;">
              <div style="font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:.8px;"><span style="color:#ef4444;font-size:15px;">●</span> ${t.destination}</div>
              <div style="margin-top:3px;font-size:14px;font-weight:600;color:#fff;line-height:1.4;">${reserva.destino || '—'}</div>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 16px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#202532;border:1px solid #343b49;border-radius:10px;">
            <tr>
              ${cell(`📅 ${t.dateTime}`, `${reserva.fechaIda || '—'} · ${reserva.horaIda || '—'}`)}
              ${cell(`🚘 ${t.vehicle}`, reserva.vehiculoNombre)}
            </tr>
            <tr>
              ${cell(`👥 ${t.passengers}`, `${reserva.numPasajeros || '—'} PAX`)}
              ${cell(`🛣️ ${t.tripType}`, reserva.tipoViaje === 'redondo' ? t.roundTrip : t.oneWay)}
            </tr>
            ${esRedondo ? `<tr><td colspan="2" style="padding:10px 12px;">
              <div style="font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:.7px;">🔄 ${t.returnLabel}</div>
              <div style="margin-top:4px;font-size:13px;color:#fff;font-weight:600;">${reserva.fechaRegreso || '—'} · ${reserva.horaRegreso || '—'}</div>
            </td></tr>` : ''}
          </table>
        </td></tr>

        <tr><td style="padding:0 16px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="min-height:92px;background:#202532;border:1px solid #343b49;border-radius:10px;">
            <tr>
              <td width="112" align="center" valign="middle" style="padding:8px 9px;">
                <div style="font-size:43px;line-height:1.05;text-align:center;">👨🏻‍✈️</div>
                <div style="display:inline-block;margin-top:5px;padding:3px 7px;background:#f3ead5;border:1px solid #c5a45e;border-radius:5px;color:#202532;font-size:10px;line-height:1.1;font-weight:800;white-space:nowrap;">${lang === 'en' ? 'YOUR NAME' : 'SU NOMBRE'}</div>
              </td>
              <td valign="middle" style="padding:9px 11px;">
                <div style="border-left:2px solid #cbd5e1;padding:4px 0 4px 11px;">
                  <div style="font-size:16px;line-height:1.2;font-weight:700;color:#fff;">${t.driverTitle}</div>
                  <div style="margin-top:5px;font-size:13px;line-height:1.35;color:#e5e7eb;">${t.driverInstructions}</div>
                </div>
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 16px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#103b32;border:1px solid #167653;border-radius:10px;">
            <tr><td style="padding:11px 13px;">
              <table role="presentation" width="100%"><tr>
                <td colspan="2" align="center" style="font-size:19px;line-height:1.3;font-weight:700;color:#34d399;letter-spacing:.3px;">${t.totalPaid}</td>
              </tr></table>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 16px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#282316;border:1px solid #8a6b2d;border-radius:10px;">
            <tr><td style="padding:12px 14px;">
              <div style="font-size:13px;font-weight:700;color:#f2cc78;">📅 ${t.calendarTitle}</div>
              <div style="margin-top:4px;font-size:12px;line-height:1.5;color:#d6d0c2;">${t.calendarNote}</div>
              <div style="margin-top:7px;font-size:11px;color:#f2cc78;">${t.calendarFile}</div>
            </td></tr>
          </table>
        </td></tr>

        <tr><td align="center" style="padding:0 18px 14px;">
          <div style="font-size:12px;line-height:1.55;color:#a1a1aa;">${t.pdfNote}</div>
        </td></tr>

        <tr><td align="center" style="padding:13px 16px;background:#11131a;border-top:2px solid #b68b3c;">
          <div style="font-size:11px;color:#a1a1aa;">${t.footerCompany}</div>
          <div style="margin-top:5px;font-size:12px;">
            <a href="https://wa.me/524151393219" style="color:#60a5fa;text-decoration:none;font-weight:700;">+52 415 139 3219</a>
          </div>
          <div style="margin-top:5px;font-size:12px;">
            <a href="mailto:contacto@transportesmx.org" style="color:#60a5fa;text-decoration:none;font-weight:600;">
              ${lang === 'en' ? 'Send email: ' : 'Enviar correo: '}contacto@transportesmx.org
            </a>
          </div>
          <div style="margin-top:4px;font-size:11px;color:#858b98;">
            <a href="https://transportesmx.org" style="color:#c5a45e;text-decoration:none;">transportesmx.org</a>
            &nbsp;·&nbsp;${t.footerLocation}
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * HTML para el email al dueño — siempre en español
 */
function htmlNotificacionDueno(reserva) {
  const t = emailLabels.es;
  const precioFormateado = `$${Number(reserva.precioTotal).toLocaleString('es-MX')} MXN`;
  const esRedondo = reserva.tipoViaje === 'redondo' && reserva.fechaRegreso;

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f0f15;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#ffffff;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0f0f15;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#1a1a24;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a5f 0%,#0d2137 100%);padding:28px 24px;text-align:center;">
            <img src="${LOGO_URL}" alt="TransportesMX" width="140" height="auto" style="display:inline-block;max-width:140px;height:auto;margin-bottom:4px;" />
            <p style="margin:0;color:rgba(255,255,255,0.5);font-size:12px;">${t.ownerPanel}</p>
          </td>
        </tr>

        <!-- Título -->
        <tr>
          <td style="padding:28px 24px 8px;">
            <h1 style="margin:0;font-size:20px;font-weight:700;color:#ffffff;">${t.ownerTitle}</h1>
            <p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,0.4);">${t.reservaNum} #${(reserva.id || 'N/A').toString().slice(0, 8)}</p>
          </td>
        </tr>

        <!-- Datos -->
        <tr>
          <td style="padding:16px 24px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
              <tr>
                <td style="padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
                  <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;letter-spacing:1px;">${t.ownerClient}</p>
                  <p style="margin:0;font-size:15px;color:#fff;font-weight:600;">${reserva.clienteNombre}</p>
                </td>
              </tr>
              <tr>
                <td style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
                  <table width="100%"><tr>
                    <td width="50%">
                      <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">📧 ${t.ownerEmail}</p>
                      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.clienteEmail}</p>
                    </td>
                    <td width="50%">
                      <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">📞 ${t.ownerPhone}</p>
                      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.clienteTelefono}</p>
                    </td>
                  </tr></table>
                </td>
              </tr>
              <tr>
                <td style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
                  <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">📍 ${t.ownerRoute}</p>
                  <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.origen} → ${reserva.destino}</p>
                </td>
              </tr>
              <tr>
                <td style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
                  <table width="100%"><tr>
                    <td width="33%">
                      <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">📅 ${t.ownerDate}</p>
                      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.fechaIda} · ${reserva.horaIda}</p>
                    </td>
                    <td width="33%">
                      <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">🚘 ${t.ownerVehicle}</p>
                      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.vehiculoNombre}</p>
                    </td>
                    <td width="33%">
                      <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">👥 ${t.ownerPax}</p>
                      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.numPasajeros}</p>
                    </td>
                  </tr></table>
                </td>
              </tr>
              ${esRedondo ? `
              <tr>
                <td style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
                  <p style="margin:0 0 2px;font-size:10px;color:rgba(255,255,255,0.3);text-transform:uppercase;">🔄 Regreso</p>
                  <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.8);">${reserva.fechaRegreso} · ${reserva.horaRegreso}</p>
                </td>
              </tr>` : ''}
              <tr>
                <td style="padding:16px 20px;">
                  <table width="100%"><tr>
                    <td><p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:1px;">💰 ${t.ownerTotal}</p></td>
                    <td style="text-align:right;"><p style="margin:0;font-size:22px;font-weight:700;color:#10b981;">${precioFormateado}</p></td>
                  </tr></table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        ${reserva.distancia ? `
        <tr>
          <td style="padding:0 24px 16px;">
            <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.3);">📏 ${t.ownerDistance}: ${reserva.distancia} ${reserva.duracion ? `· ⏱️ ${reserva.duracion}` : ''}</p>
          </td>
        </tr>` : ''}

        <!-- Footer -->
        <tr>
          <td style="background-color:rgba(0,0,0,0.3);padding:16px 24px;text-align:center;border-top:1px solid rgba(255,255,255,0.05);">
            <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.25);">${t.ownerFooter}</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * Envía confirmación al cliente + notificación al dueño,
 * ambos con Hoja de Servicio y Banner de pasajeros adjuntos.
 *
 * @param {Object} reserva - Datos de la reserva
 * @param {Buffer|null} pdfBuffer - PDF de Hoja de Servicio
 * @param {Buffer|null} bannerBuffer - PDF del Banner
 * @param {string} lang - 'es' o 'en'
 */
/**
 * Convierte fecha YYYY-MM-DD y hora HH:mm a fecha ICS local flotante.
 * No asigna una zona horaria que no venga en los datos de la reserva.
 */
function fechaHoraICS(fecha, hora) {
  if (!fecha || !hora) return null;
  const f = String(fecha).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const h = String(hora).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!f || !h) return null;
  const year = Number(f[1]), month = Number(f[2]), day = Number(f[3]);
  const hour = Number(h[1]), minute = Number(h[2]);
  const check = new Date(Date.UTC(year, month - 1, day, hour, minute));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day || hour > 23 || minute > 59) return null;
  return `${f[1]}${f[2]}${f[3]}T${String(hour).padStart(2,'0')}${String(minute).padStart(2,'0')}00`;
}

function escaparICS(value = '') {
  return String(value).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function crearCitaICS(reserva, lang = 'es') {
  const inicio = fechaHoraICS(reserva.fechaIda, reserva.horaIda);
  if (!inicio) return null;

  const finDate = new Date(Date.UTC(
    Number(inicio.slice(0,4)), Number(inicio.slice(4,6)) - 1,
    Number(inicio.slice(6,8)), Number(inicio.slice(9,11)),
    Number(inicio.slice(11,13)) + 60
  ));
  const fin = `${finDate.getUTCFullYear()}${String(finDate.getUTCMonth()+1).padStart(2,'0')}${String(finDate.getUTCDate()).padStart(2,'0')}T${String(finDate.getUTCHours()).padStart(2,'0')}${String(finDate.getUTCMinutes()).padStart(2,'0')}00`;
  const uid = `${escaparICS(reserva.id || Date.now())}@transportesmx.org`;
  const summary = lang === 'en' ? 'TransportesMX transfer' : 'Traslado TransportesMX';
  const description = [
    `${lang === 'en' ? 'Booking' : 'Reserva'}: ${reserva.id || 'N/A'}`,
    `${lang === 'en' ? 'Pickup' : 'Origen'}: ${reserva.origen || ''}`,
    `${lang === 'en' ? 'Destination' : 'Destino'}: ${reserva.destino || ''}`,
    `${lang === 'en' ? 'Vehicle' : 'Vehículo'}: ${reserva.vehiculoNombre || ''}`,
    `${lang === 'en' ? 'Passengers' : 'Pasajeros'}: ${reserva.numPasajeros || ''}`,
    ...(reserva.tipoViaje === 'redondo' && reserva.fechaRegreso
      ? [`${lang === 'en' ? 'Return' : 'Regreso'}: ${reserva.fechaRegreso} ${reserva.horaRegreso || ''}`] : [])
  ].join('\n');

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const event = [
    'BEGIN:VEVENT', `UID:${uid}`, `DTSTAMP:${stamp}`,
    `DTSTART:${inicio}`, `DTEND:${fin}`,
    `SUMMARY:${escaparICS(summary)}`,
    `DESCRIPTION:${escaparICS(description)}`,
    `LOCATION:${escaparICS(reserva.origen || '')}`,
    'END:VEVENT'
  ].join('\r\n');

  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//TransportesMX//Reservas//ES\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n${event}\r\nEND:VCALENDAR`;
}

export async function enviarEmailConfirmacion(
  reserva,
  pdfBuffer,
  bannerBuffer,
  lang = 'es'
) {
  if (!resend) {
    console.log('[Email] Resend no configurado — omitiendo envío');
    return null;
  }

  const t = emailLabels[lang] || emailLabels.es;

  // Preparar ambos documentos
  const attachments = [];

  // Hoja de Servicio
  if (pdfBuffer) {
    attachments.push({
      filename: `TransportesMX-${lang === 'en' ? 'Booking' : 'Reserva'}-${reserva.id || 'servicio'}.pdf`,
      content: pdfBuffer,
    });
  }

  // Banner de pasajeros
  if (bannerBuffer) {
    attachments.push({
      filename: `TransportesMX-Banner-Pasajeros-${reserva.id || 'servicio'}.pdf`,
      content: bannerBuffer,
    });
  }

  const clientAttachments = [...attachments];
  const icsContent = crearCitaICS(reserva, lang);
  if (icsContent) {
    clientAttachments.push({
      filename: `TransportesMX-Cita-${reserva.id || 'servicio'}.ics`,
      content: Buffer.from(icsContent, 'utf8'),
      contentType: 'text/calendar; charset=utf-8',
    });
  }

  try {
    // 1. Email al CLIENTE — en el idioma del cliente
    const clienteResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: [reserva.clienteEmail],
      subject: `${t.subjectConfirm} #${reserva.id?.slice(0, 8) || 'TransportesMX'}`,
      html: htmlConfirmacion(reserva, lang),
      attachments: clientAttachments,
    });

    console.log(
      `[Email] ✅ Confirmación enviada al cliente [${lang}]:`,
      clienteResult.data?.id
    );

    // 2. Email al DUEÑO — siempre en español
    const duenioResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: [OWNER_EMAIL],
      subject: `🚗 Nueva reserva: ${reserva.clienteNombre} — $${Number(reserva.precioTotal).toLocaleString('es-MX')}`,
      html: htmlNotificacionDueno(reserva),
      attachments,
    });

    console.log(
      '[Email] ✅ Notificación enviada al dueño:',
      duenioResult.data?.id
    );

    return {
      clienteId: clienteResult.data?.id,
      duenioId: duenioResult.data?.id,
    };
  } catch (error) {
    console.error('[Email] ❌ Error:', error.message);
    return null;
  }
}
