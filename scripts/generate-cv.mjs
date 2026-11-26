import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN_X = 42;
const MARGIN_TOP = 38;
const MARGIN_BOTTOM = 44;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_X * 2;
const DETERMINISTIC_PDF_DATE = new Date('2026-01-01T00:00:00.000Z');

const COLOR_INK = rgb(0.035, 0.035, 0.043);
const COLOR_CHARCOAL = rgb(0.16, 0.16, 0.18);
const COLOR_SECONDARY = rgb(0.32, 0.32, 0.36);
const COLOR_MUTED = rgb(0.45, 0.45, 0.49);
const COLOR_RULE = rgb(0.88, 0.88, 0.90);

const FORBIDDEN_CV_PATTERNS = [
  /Cikini/i,
  /Rp\s*0/i,
  /hemat biaya/i,
  /wa\.me/i,
  /(?:\+62|62|0)[\s-]*8\d[\d\s-]{7,13}/,
];

const WIN_ANSI_PUNCT = new Set([0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026]);
const CHAR_MAP = {
  '\u2192': '->',
  '\u2190': '<-',
  '\u2265': '>=',
  '\u2264': '<=',
  '\u00d7': 'x',
};

const COMPACT_PROJECT_COPY = {
  'spk-bansos-jurangmangu-barat': {
    defaultProblemPrefix: 'Seleksi penerima bantuan sosial di RT 003/RW 01',
    defaultSolutionPrefix: 'Menerapkan prinsip SAW menentukan peringkat',
    tag: 'Sistem Pendukung Keputusan · Skripsi',
    problem:
      'Seleksi penerima bantuan sosial RT 003/RW 01 Kel. Jurangmangu Barat butuh peringkat adil dan penjelasan mudah tanpa membocorkan data warga ke AI eksternal.',
    solution:
      'SAW deterministik 4 desimal (filter TMS & tie-breaker 4 tingkat) di Django + narasi Gemini API berpayload anonim dengan fallback aturan lokal & ekspor PDF ReportLab.',
  },
  'projek-auto-company': {
    defaultProblemPrefix: 'Calon pembeli mobil dan pelanggan bengkel',
    defaultSolutionPrefix: 'Membangun monolith Laravel 11',
    tag: 'Portal Otomotif · Laravel Monolith',
    problem:
      'Calon pembeli mobil dan pelanggan bengkel sulit mengecek katalog suku cadang, booking layanan, serta memantau antrean servis secara langsung tanpa login akun.',
    solution:
      'Monolith Laravel 11 dengan showroom interaktif 2.5D (Swiper + GSAP), tiket publik TD-/SRV- tanpa login, penguncian stok atomik (lockForUpdate), 4 peran staf, & ADR-001 s.d. ADR-008.',
  },
  'asisten-rt-003': {
    defaultProblemPrefix: 'Pengurus RT membutuhkan pencatatan kas iuran',
    defaultSolutionPrefix: 'Merancang PWA mobile-first offline-first',
    tag: 'Administrasi Warga · PWA Offline-First',
    problem:
      'Pengurus RT butuh pencatatan kas iuran transparan dan penerbitan surat pengantar resmi yang cepat tanpa terbebani biaya server bulanan atau koneksi internet selalu aktif.',
    solution:
      'PWA mobile offline-first dengan pengisian mandiri surat pengantar lewat tautan WhatsApp (#wa= / #d=), ekspor PDF A4 resmi via jsPDF, dan Kas Pos Amplop sinkron.',
  },
  'sentiment-analysis-web': {
    defaultProblemPrefix: 'Analisis manual atas ratusan ulasan teks',
    defaultSolutionPrefix: 'Mengembangkan aplikasi web Flask + PyTorch',
    tag: 'Proyek Akademik AI · NLP',
    problem:
      'Evaluasi manual ratusan ulasan teks berbahasa Indonesia berjalan lambat dan tidak konsisten dalam mengenali sentimen Positif, Netral, maupun Negatif.',
    solution:
      'Aplikasi web NLP Flask + PyTorch memakai model IndoBERT (HuggingFace) dengan lazy loading hemat memori, filter kata kasar, tema dinamis, serta visualisasi Chart.js & Wordcloud.',
  },
};

function assertPrivacySafeInput(value) {
  if (typeof value === 'string') {
    if (FORBIDDEN_CV_PATTERNS.some((re) => re.test(value))) {
      throw new Error('Data CV mengandung frasa atau informasi privasi terlarang.');
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) assertPrivacySafeInput(item);
    return;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) assertPrivacySafeInput(item);
  }
}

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
    } else {
      out += ' ';
    }
  }
  return out.replace(/[ \t\r\n]+/g, ' ').trim();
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
      // Break overly long unspaced tokens (such as URLs) cleanly within maxWidth.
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

function resolveProjectCopy(project) {
  const preset = COMPACT_PROJECT_COPY[project.slug];
  if (
    preset &&
    String(project.problem ?? '').startsWith(preset.defaultProblemPrefix) &&
    String(project.solution ?? '').startsWith(preset.defaultSolutionPrefix)
  ) {
    return preset;
  }
  return {
    tag: project.category,
    problem: project.problem,
    solution: project.solution || project.summary,
  };
}

export async function buildCvPdfBytes({ profile, projects, certifications = [] }) {
  assertPrivacySafeInput({ profile, projects, certifications });

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`CV - ${sanitizeText(profile.identity.fullName)}`);
  pdfDoc.setAuthor(sanitizeText(profile.identity.fullName));
  pdfDoc.setSubject(sanitizeText(profile.identity.roleTag));
  pdfDoc.setCreationDate(DETERMINISTIC_PDF_DATE);
  pdfDoc.setModificationDate(DETERMINISTIC_PDF_DATE);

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

  function drawRule(yPos, thickness = 0.6, color = COLOR_RULE, startX = MARGIN_X) {
    page.drawLine({
      start: { x: startX, y: yPos },
      end: { x: A4_WIDTH - MARGIN_X, y: yPos },
      thickness,
      color,
    });
  }

  function drawSectionHeader(title) {
    ensureSpace(32);
    y -= 6;
    drawLineText(title, MARGIN_X, y, { font: fonts.sansBold, size: 8, color: COLOR_MUTED });
    y -= 5;
    drawRule(y, 0.85, COLOR_INK);
    y -= 13;
  }

  addPage();

  page.drawRectangle({
    x: MARGIN_X,
    y: A4_HEIGHT - 22,
    width: CONTENT_WIDTH,
    height: 2.5,
    color: COLOR_INK,
  });

  drawLineText(profile.identity.fullName, MARGIN_X, y - 4, {
    font: fonts.serifBold,
    size: 23,
    color: COLOR_INK,
  });
  drawLineText(profile.identity.roleTag, MARGIN_X, y - 20, {
    font: fonts.sansBold,
    size: 8.3,
    color: COLOR_SECONDARY,
  });

  const rightHeaderLines = [
    { text: `${profile.contact.location}  |  ${profile.contact.phoneDisplay}`, color: COLOR_SECONDARY, yOffset: 0 },
    { text: profile.contact.email, color: COLOR_INK, yOffset: -11.5 },
    { text: profile.contact.githubHandle, color: COLOR_SECONDARY, yOffset: -23 },
  ];
  for (const item of rightHeaderLines) {
    const text = sanitizeText(item.text);
    const width = fonts.sans.widthOfTextAtSize(text, 8.2);
    drawLineText(text, A4_WIDTH - MARGIN_X - width, y + item.yOffset, {
      font: fonts.sans,
      size: 8.2,
      color: item.color,
    });
  }

  y -= 34;
  drawRule(y, 1.1, COLOR_INK);
  y -= 15;

  drawSectionHeader('RINGKASAN PROFIL');
  const bioLines = wrapText(profile.identity.heroBio, fonts.sans, 9, CONTENT_WIDTH);
  for (const line of bioLines) {
    drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 9, color: COLOR_INK });
    y -= 12.4;
  }

  y -= 3;
  const quoteLines = wrapText(`"${profile.principleQuote.text}"`, fonts.sansOblique, 8.4, CONTENT_WIDTH - 10);
  const quoteTopY = y + 7;
  for (const line of quoteLines) {
    drawLineText(line, MARGIN_X + 9, y, { font: fonts.sansOblique, size: 8.4, color: COLOR_SECONDARY });
    y -= 11.6;
  }
  const quoteBottomY = y + 9;
  page.drawLine({
    start: { x: MARGIN_X + 1.5, y: quoteTopY },
    end: { x: MARGIN_X + 1.5, y: quoteBottomY },
    thickness: 1.5,
    color: COLOR_MUTED,
  });
  y -= 8;

  drawSectionHeader('PROYEK REKAYASA & GITHUB');
  const indentX = MARGIN_X + 18;
  const valueX = indentX + 45;
  const valueWidth = A4_WIDTH - MARGIN_X - valueX;

  projects.forEach((project, idx) => {
    const copy = resolveProjectCopy(project);
    const problemLines = wrapText(copy.problem, fonts.sans, 8.4, valueWidth);
    const solutionLines = wrapText(copy.solution, fonts.sans, 8.4, valueWidth);
    const stackText = project.stack.map((item) => item.replace('ReportLab PDF', 'ReportLab\u00A0PDF')).join(', ');
    const stackLines = wrapText(stackText, fonts.sans, 8.1, valueWidth);
    const repoLines = project.repoUrl
      ? wrapText(project.repoUrl.replace(/^https?:\/\//, ''), fonts.sans, 8.1, valueWidth)
      : [];

    const neededHeight =
      15 +
      problemLines.length * 11.5 +
      2 +
      solutionLines.length * 11.5 +
      2 +
      stackLines.length * 11 +
      (repoLines.length ? repoLines.length * 11 + 2 : 0) +
      15;
    ensureSpace(neededHeight);

    drawLineText(project.number, MARGIN_X, y, { font: fonts.sansBold, size: 9, color: COLOR_MUTED });
    drawLineText(project.title, indentX, y, { font: fonts.sansBold, size: 10, color: COLOR_INK });

    const titleWidth = fonts.sansBold.widthOfTextAtSize(sanitizeText(project.title), 10);
    const statusText = sanitizeText(
      `Solo Developer · ${project.isPrivate ? 'Repo Privat (Demo Lokal)' : 'Repo Publik'}`,
    );
    const statusWidth = fonts.sans.widthOfTextAtSize(statusText, 7.8);
    const tagCandidate = `— ${sanitizeText(copy.tag)}`;
    const tagMaxWidth = A4_WIDTH - MARGIN_X - statusWidth - (indentX + titleWidth + 14);
    if (tagMaxWidth > 40 && fonts.sans.widthOfTextAtSize(tagCandidate, 8.2) <= tagMaxWidth) {
      drawLineText(tagCandidate, indentX + titleWidth + 5, y + 0.4, {
        font: fonts.sans,
        size: 8.2,
        color: COLOR_SECONDARY,
      });
    }
    drawLineText(statusText, A4_WIDTH - MARGIN_X - statusWidth, y + 0.4, {
      font: fonts.sans,
      size: 7.8,
      color: COLOR_MUTED,
    });
    y -= 14;

    const rows = [
      { label: 'Masalah', lines: problemLines, color: COLOR_INK, leading: 11.5, size: 8.4 },
      { label: 'Solusi', lines: solutionLines, color: COLOR_INK, leading: 11.5, size: 8.4 },
      { label: 'Stack', lines: stackLines, color: COLOR_SECONDARY, leading: 11, size: 8.1 },
    ];
    if (repoLines.length > 0) {
      rows.push({ label: 'Repo', lines: repoLines, color: COLOR_MUTED, leading: 11, size: 8.1 });
    }
    for (const row of rows) {
      drawLineText(row.label, indentX, y, { font: fonts.sansBold, size: 8, color: COLOR_CHARCOAL });
      for (const line of row.lines) {
        drawLineText(line, valueX, y, { font: fonts.sans, size: row.size, color: row.color });
        y -= row.leading;
      }
      y -= 1.8;
    }

    if (idx < projects.length - 1) {
      y -= 4;
      drawRule(y, 0.4, COLOR_RULE, indentX);
      y -= 11;
    } else {
      y -= 8;
    }
  });

  drawSectionHeader('PENDIDIKAN');
  for (const edu of profile.education) {
    const cleanDetails = sanitizeText(edu.details);
    const highlightWords = sanitizeText(edu.highlight).toLowerCase().split(' ').filter(Boolean);
    const isRedundantHighlight =
      highlightWords.length > 0 && highlightWords.every((w) => cleanDetails.toLowerCase().includes(w));
    const subline = isRedundantHighlight ? `${edu.degree} · ${edu.details}` : `${edu.degree} · ${edu.highlight}`;
    const detailLines = isRedundantHighlight ? [] : wrapText(edu.details, fonts.sans, 8.2, CONTENT_WIDTH);
    const needed = 13 + 11.5 + detailLines.length * 11 + 6;
    ensureSpace(needed);

    const periodText = sanitizeText(edu.period);
    const periodWidth = fonts.sans.widthOfTextAtSize(periodText, 8.2);
    drawLineText(edu.institution, MARGIN_X, y, { font: fonts.sansBold, size: 9.5, color: COLOR_INK });
    drawLineText(periodText, A4_WIDTH - MARGIN_X - periodWidth, y, {
      font: fonts.sans,
      size: 8.2,
      color: COLOR_MUTED,
    });
    y -= 12.2;

    drawLineText(subline, MARGIN_X, y, {
      font: isRedundantHighlight ? fonts.sans : fonts.sansBold,
      size: 8.3,
      color: COLOR_SECONDARY,
    });
    y -= 11.4;

    for (const line of detailLines) {
      drawLineText(line, MARGIN_X, y, { font: fonts.sans, size: 8.2, color: COLOR_SECONDARY });
      y -= 11;
    }
    y -= 7;
  }

  drawSectionHeader('KEAHLIAN TEKNIS');
  const skillValueX = MARGIN_X + 86;
  const skillValueWidth = A4_WIDTH - MARGIN_X - skillValueX;
  for (const group of profile.skillGroups) {
    const wrapped = wrapText(group.items.join(', '), fonts.sans, 8.3, skillValueWidth);
    ensureSpace(wrapped.length * 11.2 + 3);
    drawLineText(group.category, MARGIN_X, y, { font: fonts.sansBold, size: 8.3, color: COLOR_CHARCOAL });
    for (const line of wrapped) {
      drawLineText(line, skillValueX, y, { font: fonts.sans, size: 8.3, color: COLOR_INK });
      y -= 11.2;
    }
    y -= 2.5;
  }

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

  const totalPages = pages.length;
  const footerLeft = sanitizeText(
    `${profile.identity.fullName} · ${profile.contact.location} · ${profile.contact.phoneDisplay}`,
  );
  pages.forEach((p, index) => {
    page = p;
    drawRule(32, 0.5, COLOR_RULE);
    drawLineText(footerLeft, MARGIN_X, 20, { font: fonts.sans, size: 7.5, color: COLOR_MUTED, record: false });
    const pageLabel = `Halaman ${index + 1} / ${totalPages}`;
    const labelWidth = fonts.sans.widthOfTextAtSize(pageLabel, 7.5);
    drawLineText(pageLabel, A4_WIDTH - MARGIN_X - labelWidth, 20, {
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

  const { pdfBytes } = await buildCvPdfBytes({
    profile: JSON.parse(profileRaw),
    projects: JSON.parse(projectsRaw),
    certifications: JSON.parse(certsRaw),
  });

  const publicDir = path.join(rootDir, 'public');
  await mkdir(publicDir, { recursive: true });
  const outPath = path.join(publicDir, 'CV_Jovanka_Surya_Dilla_IT.pdf');
  await writeFile(outPath, pdfBytes);
  console.log(`Generated ${path.relative(rootDir, outPath)} (${pdfBytes.byteLength} bytes)`);
}

const isDirectRun =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  await main();
}
