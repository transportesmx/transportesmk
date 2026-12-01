
import { jsPDF } from 'jspdf';
import fs from 'fs';
import path from 'path';

/**
 * Generador SERVER-SIDE del Banner de Pasajeros
 * Transportes MX
 *
 * Carta horizontal.
 * Logotipo centrado y proporcional.
 * Nombre en mayúsculas, negrita y cursiva.
 * Ajuste automático según el ancho real del texto.
 *
 * Compatible con Stripe / API Routes de Next.js.
 * Devuelve un documento jsPDF.
 */

export async function generarBannerCliente(reservaData = {}) {
  try {
    // =========================================
    // 1. OBTENER NOMBRE DEL CLIENTE
    // =========================================
    const nombre =
      reservaData.clienteNombre ||
      reservaData.nombre ||
      reservaData.nombreCliente ||
      reservaData.pasajero ||
      'CLIENTE';

    const nombreFinal =
      String(nombre).trim().toUpperCase() || 'CLIENTE';

    // =========================================
    // 2. CONFIGURAR PDF CARTA HORIZONTAL
    // =========================================
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'letter',
      compress: true,
    });

    const pageW = 279.4;
    const pageH = 215.9;
    const margin = 8;

    // =========================================
    // 3. FONDO BLANCO
    // =========================================
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageW, pageH, 'F');

    // =========================================
    // 4. CARGAR Y CENTRAR LOGOTIPO
    // =========================================
    const logoPath = path.join(
      process.cwd(),
      'public',
      'logo.jpg'
    );

    const logoY = 8;
    const logoMaxW = 145;
    const logoMaxH = 72;

    let logoW = 0;
    let logoH = 0;

    if (fs.existsSync(logoPath)) {
      const logoBuffer = fs.readFileSync(logoPath);

      const logoData =
        `data:image/jpeg;base64,${logoBuffer.toString('base64')}`;

      const props = pdf.getImageProperties(logoData);
      const ratio = props.width / props.height;

      logoW = logoMaxW;
      logoH = logoW / ratio;

      // Conservar proporciones y respetar altura máxima
      if (logoH > logoMaxH) {
        logoH = logoMaxH;
        logoW = logoH * ratio;
      }

      const logoX = (pageW - logoW) / 2;

      pdf.addImage(
        logoData,
        'JPEG',
        logoX,
        logoY,
        logoW,
        logoH,
        undefined,
        'FAST'
      );
    } else {
      console.warn(
        '[Banner] No se encontró public/logo.jpg'
      );
    }

    // =========================================
    // 5. CALCULAR ÁREA DISPONIBLE
    // =========================================
    const availableW = pageW - margin * 2;

    // Separación entre logotipo y nombre
    const separacionBlanca = 1.5;

    const logoBottom = logoY + logoH;

    const textTop = fs.existsSync(logoPath)
      ? logoBottom + separacionBlanca
      : pageH * 0.40;

    const availableH = Math.max(
      10,
      pageH - textTop - margin
    );

    // =========================================
    // 6. CONFIGURAR TIPOGRAFÍA
    // =========================================
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bolditalic');

    const fontInicial = 100;
    pdf.setFontSize(fontInicial);

    // Medir el ancho real del nombre
    const textWidth = pdf.getTextWidth(nombreFinal);

    // Aprovechar el 97 % del ancho disponible
    const anchoObjetivo = availableW * 0.97;

    // =========================================
    // 7. AJUSTAR TAMAÑO AUTOMÁTICAMENTE
    // =========================================
    let fontSize = fontInicial;

    if (textWidth > 0) {
      fontSize =
        fontInicial * (anchoObjetivo / textWidth);
    }

    // Limitar tamaño según la altura disponible
    const mmPorPunto = 0.3528;
    const factorAlturaTexto = 0.85;

    const maxFontPorAltura =
      availableH / (mmPorPunto * factorAlturaTexto);

    fontSize = Math.min(
      fontSize,
      maxFontPorAltura
    );

    // No establecer un mínimo fijo que pueda provocar
    // que los nombres largos se salgan de la página.
    fontSize = Math.max(fontSize, 4);

    pdf.setFontSize(fontSize);

    // =========================================
    // 8. POSICIONAR EL NOMBRE
    // =========================================
    const alturaTextoMM = fontSize * mmPorPunto;

    const baselineOffset = alturaTextoMM * 0.78;

    const nombreY = textTop + baselineOffset;

    // Centrado horizontal
    pdf.text(
      nombreFinal,
      pageW / 2,
      nombreY,
      {
        align: 'center',
      }
    );

    // =========================================
    // 9. REGISTRO
    // =========================================
    console.log(
      `[Banner] PDF generado correctamente | ` +
      `Carta horizontal | ` +
      `Nombre: ${nombreFinal} | ` +
      `Ancho disponible: ${availableW.toFixed(1)} mm | ` +
      `Fuente: ${fontSize.toFixed(1)} pt`
    );

    // =========================================
    // 10. DEVOLVER DOCUMENTO PDF
    // =========================================
    return pdf;

  } catch (error) {
    console.error(
      '[Banner] Error generando PDF de pasajeros:',
      error
    );

    throw error;
  }
}
