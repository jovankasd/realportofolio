import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN_X = 44;
const MARGIN_TOP = 44;
const MARGIN_BOTTOM = 48;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_X * 2;

const COLOR_INK = rgb(0.035, 0.035, 0.043);
const COLOR_SECONDARY = rgb(0.32, 0.32, 0.36);
const COLOR_MUTED = rgb(0.44, 0.44, 0.48);
const COLOR_RULE = rgb(0.86, 0.86, 0.89);

const WIN_ANSI_PUNCT = new Set([0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026]);
const CHAR_MAP = {
  '\u2192': '->',
  '\u2190': '<-',
  '\u2265': '>=',
  '\u2264': '<=',
  '\u00d7': 'x',
};

function sanitizeText(value) {
  const input = String(value ?? '');
  let out = '';
  for (const ch of input) {
    if (CHAR_MAP[ch]) {
      out += CHAR_MAP[ch];
      continue;
    }
    const code = ch.codePointAt(0) ?? 32;
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_PUNCT.has(code)) {
      out += ch;
    } else if (code === 0x0a || code === 0x09) {
      out += ' ';
    } else {
      out += ' ';
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function wrapText(text, font, size, maxWidth) {
  const clean = sanitizeText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      current = word;
    } else {
      // Break overly long unspaced tokens (such as URLs) cleanly at maxWidth.
      let chunk = '';
      for (const ch of word) {
        if (font.widthOfTextAtSize(chunk + ch, size) > maxWidth && chunk) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const COMPACT_PROBLEM_SOLUTIONS = {
  'spk-bansos-jurangmangu-barat':
    'Menjawab kebutuhan seleksi bansos RT yang adil tanpa membocorkan data warga ke AI: skor SAW deterministik 4 desimal di Django + narasi Gemini berpayload anonim & fallback aturan lokal.',
  'projek-auto-company':
    'Menjawab kendala akses katalog & status servis tanpa keharusan membuat akun: showroom interaktif 2.5D, tiket publik TD-/SRV-, dan penguncian stok atomik (lockForUpdate) pada monolith Laravel 11.',
  'asisten-rt-003':
    'Menjawab administrasi kas RT dan pembuatan surat pengantar tanpa biaya server bulanan: PWA offline-first via tautan WhatsApp (#d=), terbitan PDF A4 mandiri di perangkat, dan kas pos amplop.',
  'sentiment-analysis-web':
    'Menjawab lambatnya evaluasi manual ulasan teks berbahasa Indonesia: aplikasi web NLP PyTorch IndoBERT untuk klasifikasi 3 kelas dengan lazy loading memori hemat dan visualisasi Chart.js.',
};

export async function buildCvPdfBytes({ profile, projects, certifications = [], layout = 'compact' }) {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`CV - ${sanitizeText(profile.identity.fullName)}`);
  pdfDoc.setAuthor(sanitizeText(profile.identity.fullName));
  pdfDoc.setSubject(sanitizeText(profile.identity.roleTag));

  const fonts = {
    serifBold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
    sans: await pdfDoc.embedFont(StandardFonts.Helvetica),
    sansBold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
    sansOblique: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
  };

  const pages = [];
  const drawnLines = [];
  let page = null;
  let y = 0;

  function addPage() {
    page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    pages.push(page);
    y = A4_HEIGHT - MARGIN_TOP;
  }

  function ensureSpace(neededHeight) {
    if (!page || y - neededHeight < MARGIN_BOTTOM) {
      addPage();
    }
  }

  function drawLineText(text, x, yPos, { font = fonts.sans, size = 9, color = COLOR_INK, record = true } = {}) {
    const clean = sanitizeText(text);
    if (!clean) return;
    page.drawText(clean, { x, y: yPos, size, font, color });
    if (record) drawnLines.push(clean);
  }

  function drawWrapped(text, x, maxWidth, { font = fonts.sans, size = 9, leading = 12.5, color = COLOR_INK } = {}) {
    const lines = wrapText(text, font, size, maxWidth);
    for (const line of lines) {
      ensureSpace(leading);
      drawLineText(line, x, y, { font, size, color });
      y -= leading;
    }
    return lines.length;
  }

  function drawRule(yPos, thickness = 0.6, color = COLOR_RULE) {
    page.drawLine({
      start: { x: MARGIN_X, y: yPos },
      end: { x: A4_WIDTH - MARGIN_X, y: yPos },
      thickness,
      color,
    });
  }

  function drawSectionHeader(title) {
    ensureSpace(32);
    y -= layout === 'detailed' ? 7 : 5;
    drawLineText(title, MARGIN_X, y, { font: fonts.sansBold, size: 8.5, color: COLOR_MUTED });
    y -= 5;
    drawRule(y, 0.8, COLOR_INK);
    y -= layout === 'detailed' ? 12 : 10;
  }

  addPage();

  // Top editorial bar & identity header
  page.drawRectangle({
    x: MARGIN_X,
    y: A4_HEIGHT - 28,
    width: CONTENT_WIDTH,
    height: 2.2,
    color: COLOR_INK,
  });

  drawLineText(profile.identity.fullName, MARGIN_X, y, {
    font: fonts.serifBold,
    size: layout === 'detailed' ? 24 : 22,
    color: COLOR_INK,
  });
  y -= 16;

  drawLineText(profile.identity.roleTag, MARGIN_X, y, {
    font: fonts.sansBold,
    size: 8.5,
    color: COLOR_MUTED,
  });
  y -= 13;

  const contactSummary = [
    profile.contact.location,
    profile.contact.email,
    profile.contact.githubHandle,
    profile.contact.phoneDisplay,
  ].join('  ·  ');
  drawWrapped(contactSummary, MARGIN_X, CONTENT_WIDTH, {
    font: fonts.sans,
    size: 8.5,
    leading: 11.5,
    color: COLOR_SECONDARY,
  });
  y -= 2;
  drawRule(y, 1, COLOR_INK);
  y -= layout === 'detailed' ? 12 : 10;

  // Section 1: Profile summary
  drawSectionHeader('RINGKASAN PROFIL');
  drawWrapped(profile.identity.heroBio, MARGIN_X, CONTENT_WIDTH, {
    font: fonts.sans,
    size: 9.2,
    leading: 13,
    color: COLOR_INK,
  });
  y -= 2;
  drawWrapped(`"${profile.principleQuote.text}"`, MARGIN_X, CONTENT_WIDTH, {
    font: fonts.sansOblique,
    size: 8.5,
    leading: 12,
    color: COLOR_SECONDARY,
  });
  y -= layout === 'detailed' ? 5 : 3;

  // Section 2: Real GitHub Projects
  drawSectionHeader('PROYEK REKAYASA & GITHUB');
  projects.forEach((project, idx) => {
    if (layout === 'detailed' && idx === 2) {
      addPage();
    }

    const archText = `Alur Arsitektur: ${project.architectureNodes.map((n) => n.title).join(' -> ')}`;
    const archLines = wrapText(archText, fonts.sans, 8.2, CONTENT_WIDTH);
    const stackText = `Stack: ${project.stack.join(', ')}`;
    const stackLines = wrapText(stackText, fonts.sans, 8.2, CONTENT_WIDTH);
    const repoLines = project.repoUrl ? wrapText(`Repositori: ${project.repoUrl}`, fonts.sans, 8, CONTENT_WIDTH) : [];

    let problemLines = [];
    let solutionLines = [];
    let compactLines = [];

    if (layout === 'detailed') {
      problemLines = wrapText(project.problem, fonts.sans, 8.5, CONTENT_WIDTH);
      solutionLines = wrapText(project.solution, fonts.sans, 8.5, CONTENT_WIDTH);
    } else {
      const compactText =
        COMPACT_PROBLEM_SOLUTIONS[project.slug] ||
        `${project.problem ? `Menjawab: ${project.problem} ` : ''}${project.summary}`;
      compactLines = wrapText(compactText, fonts.sans, 8.5, CONTENT_WIDTH);
    }

    const neededHeight =
      layout === 'detailed'
        ? 14 + // title
          11 + // category
          10 + problemLines.length * 11.2 + // problem
          10 + solutionLines.length * 11.2 + // solution
          archLines.length * 10.5 +
          stackLines.length * 10.5 +
          repoLines.length * 10 +
          20
        : 13 +
          10.5 +
          compactLines.length * 11.2 +
          archLines.length * 10.2 +
          stackLines.length * 10.2 +
          repoLines.length * 9.8 +
          12;

    ensureSpace(neededHeight);

    const statusText = sanitizeText(project.isPrivate ? 'Repo Privat · Demo Lokal' : project.demoNote);
    const statusWidth = fonts.sans.widthOfTextAtSize(statusText, 8);
    const titleText = `${project.number} · ${project.title}`;
    drawLineText(titleText, MARGIN_X, y, { font: fonts.sansBold, size: 10, color: COLOR_INK });

    const titleWidth = fonts.sansBold.widthOfTextAtSize(sanitizeText(titleText), 10);
    const subtitleGap = 4;
    const subMaxWidth = CONTENT_WIDTH - titleWidth - statusWidth - 16;
    const subtitleCandidate = `— ${sanitizeText(project.subtitle)}`;
    if (subMaxWidth > 40 && fonts.sans.widthOfTextAtSize(subtitleCandidate, 8.2) <= subMaxWidth) {
      drawLineText(subtitleCandidate, MARGIN_X + titleWidth + subtitleGap, y + 0.5, {
        font: fonts.sans,
        size: 8.2,
        color: COLOR_MUTED,
      });
    }
    drawLineText(statusText, A4_WIDTH - MARGIN_X - statusWidth, y + 0.5, {
      font: fonts.sans,
      size: 8,
      color: COLOR_MUTED,
    });
    y -= 11.5;

    drawLineText(`${project.category} · ${project.roleHighlight}`, MARGIN_X, y, {
      font: fonts.sansBold,
      size: 8,
      color: COLOR_SECONDARY,
    });
    y -= 11;

    if (layout === 'detailed') {
      drawLineText('Masalah Lapangan:', MARGIN_X, y, {
        font: fonts.sansBold,
        size: 8.2,
        color: COLOR_MUTED,
      });
      y -= 10.5;
      for (const line of problemLines) {
        drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.5, color: COLOR_INK });
        y -= 11.2;
      }

      drawLineText('Arsitektur & Solusi:', MARGIN_X, y, {
        font: fonts.sansBold,
        size: 8.2,
        color: COLOR_MUTED,
      });
      y -= 10.5;
      for (const line of solutionLines) {
        drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.5, color: COLOR_INK });
        y -= 11.2;
      }
    } else {
      for (const line of compactLines) {
        drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.5, color: COLOR_INK });
        y -= 11.2;
      }
    }

    for (const line of archLines) {
      drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.2, color: COLOR_SECONDARY });
      y -= 10.2;
    }
    for (const line of stackLines) {
      drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.2, color: COLOR_SECONDARY });
      y -= 10.2;
    }
    for (const line of repoLines) {
      drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8, color: COLOR_MUTED });
      y -= 9.8;
    }

    if (idx < projects.length - 1 && !(layout === 'detailed' && idx === 1)) {
      y -= 2.5;
      drawRule(y, 0.4, COLOR_RULE);
      y -= layout === 'detailed' ? 9 : 7;
    } else {
      y -= 3;
    }
  });

  // Section 3: Education
  drawSectionHeader('PENDIDIKAN');
  for (const edu of profile.education) {
    const detailLines = wrapText(edu.details, fonts.sans, 8.3, CONTENT_WIDTH);
    const needed = 13 + 11.5 + detailLines.length * 11 + 8;
    ensureSpace(needed);

    const periodText = sanitizeText(edu.period);
    const periodWidth = fonts.sans.widthOfTextAtSize(periodText, 8.3);
    drawLineText(edu.institution, MARGIN_X, y, { font: fonts.sansBold, size: 9.6, color: COLOR_INK });
    drawLineText(periodText, A4_WIDTH - MARGIN_X - periodWidth, y, {
      font: fonts.sans,
      size: 8.3,
      color: COLOR_MUTED,
    });
    y -= 12;

    drawLineText(`${edu.degree} · ${edu.highlight}`, MARGIN_X, y, {
      font: fonts.sans,
      size: 8.7,
      color: COLOR_SECONDARY,
    });
    y -= 11.5;

    for (const line of detailLines) {
      drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.3, color: COLOR_MUTED });
      y -= 11;
    }
    y -= 5;
  }

  // Section 4: Technical Skills
  drawSectionHeader('KEAHLIAN TEKNIS');
  for (const group of profile.skillGroups) {
    const lineText = `${group.category}: ${group.items.join(', ')}`;
    const wrapped = wrapText(lineText, fonts.sans, 8.6, CONTENT_WIDTH);
    ensureSpace(wrapped.length * 11.5 + 4);
    for (const line of wrapped) {
      drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.6, color: COLOR_INK });
      y -= 11.5;
    }
    y -= 2.5;
  }

  // Section 5: Conditional Certifications (auto-hide when empty)
  if (Array.isArray(certifications) && certifications.length > 0) {
    drawSectionHeader('SERTIFIKASI & KREDENSIAL');
    for (const cert of certifications) {
      const metaParts = [cert.issuer, cert.issuedAt, cert.credentialId ? `ID: ${cert.credentialId}` : null].filter(Boolean);
      const metaLine = metaParts.join(' · ');
      const verifyLines = cert.verifyUrl ? wrapText(`Verifikasi: ${cert.verifyUrl}`, fonts.sans, 8, CONTENT_WIDTH) : [];
      const needed = 12 + 11 + verifyLines.length * 10.5 + 6;
      ensureSpace(needed);

      drawLineText(cert.title, MARGIN_X, y, { font: fonts.sansBold, size: 9.2, color: COLOR_INK });
      y -= 11.5;
      drawLineText(metaLine, MARGIN_X, y, { font: fonts.sans, size: 8.3, color: COLOR_SECONDARY });
      y -= 11;
      for (const line of verifyLines) {
        drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8, color: COLOR_MUTED });
        y -= 10.5;
      }
      y -= 4;
    }
  }

  // Page Footers
  const totalPages = pages.length;
  const footerLeft = sanitizeText(
    `${profile.identity.fullName} · ${profile.contact.location} · ${profile.contact.phoneDisplay}`,
  );
  pages.forEach((p, index) => {
    page = p;
    drawRule(34, 0.5, COLOR_RULE);
    drawLineText(footerLeft, MARGIN_X, 22, { font: fonts.sans, size: 7.5, color: COLOR_MUTED, record: false });
    const pageLabel = `Halaman ${index + 1} / ${totalPages}`;
    const labelWidth = fonts.sans.widthOfTextAtSize(pageLabel, 7.5);
    drawLineText(pageLabel, A4_WIDTH - MARGIN_X - labelWidth, 22, {
      font: fonts.sans,
      size: 7.5,
      color: COLOR_MUTED,
      record: false,
    });
  });

  const pdfBytes = await pdfDoc.save();
  return {
    pdfBytes,
    extractedTextSummary: drawnLines.join('\n'),
  };
}

async function main() {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const [profileRaw, projectsRaw, certsRaw] = await Promise.all([
    readFile(path.join(rootDir, 'src', 'data', 'profile.json'), 'utf8'),
    readFile(path.join(rootDir, 'src', 'data', 'projects.json'), 'utf8'),
    readFile(path.join(rootDir, 'src', 'data', 'certifications.json'), 'utf8'),
  ]);

  const profile = JSON.parse(profileRaw);
  const projects = JSON.parse(projectsRaw);
  const certifications = JSON.parse(certsRaw);

  const [resCompact, resDetailed] = await Promise.all([
    buildCvPdfBytes({ profile, projects, certifications, layout: 'compact' }),
    buildCvPdfBytes({ profile, projects, certifications, layout: 'detailed' }),
  ]);

  const publicDir = path.join(rootDir, 'public');
  await mkdir(publicDir, { recursive: true });

  await Promise.all([
    writeFile(path.join(publicDir, 'CV_Jovanka_Surya_Dilla_IT.pdf'), resCompact.pdfBytes),
    writeFile(path.join(publicDir, 'CV_Jovanka_Surya_Dilla_IT_1Halaman.pdf'), resCompact.pdfBytes),
    writeFile(path.join(publicDir, 'CV_Jovanka_Surya_Dilla_IT_2Halaman.pdf'), resDetailed.pdfBytes),
  ]);

  console.log(`Generated:`);
  console.log(`- public/CV_Jovanka_Surya_Dilla_IT.pdf (Opsi Default 1 Halaman: ${resCompact.pdfBytes.byteLength} bytes)`);
  console.log(`- public/CV_Jovanka_Surya_Dilla_IT_1Halaman.pdf (Opsi 1 Halaman: ${resCompact.pdfBytes.byteLength} bytes)`);
  console.log(`- public/CV_Jovanka_Surya_Dilla_IT_2Halaman.pdf (Opsi 2 Halaman: ${resDetailed.pdfBytes.byteLength} bytes)`);
}

const isDirectRun =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  await main();
}
