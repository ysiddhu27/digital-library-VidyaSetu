// Pure-JS minimal valid PDF-1.4 generator so "Download PDF" works 100% offline with zero dependencies.

function sanitizePdfText(str = '') {
  return String(str)
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(text, maxChars = 78) {
  const words = sanitizePdfText(text).split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!word) continue;
    if ((current + ' ' + word).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current.trim());
  return lines;
}

export function buildStudyGuidePdf(book) {
  const contentLines = [];
  contentLines.push({ size: 18, bold: true, text: sanitizePdfText(book.titleEn || book.title) });
  contentLines.push({
    size: 11,
    bold: false,
    text: sanitizePdfText(
      `Grade ${book.grade} | ${book.subject} | Language: ${book.languageLabel} | VidyaSetu (Team Quad Core)`
    ),
  });
  contentLines.push({ size: 10, bold: false, text: '------------------------------------------------------------------------------' });
  contentLines.push({ size: 10, bold: false, text: '' });

  for (const chapter of book.chapters || []) {
    contentLines.push({ size: 13, bold: true, text: sanitizePdfText(chapter.titleEn || chapter.title) });
    const paras = chapter.bodyEn || chapter.body || [];
    for (const para of paras) {
      const wrapped = wrapText(para, 82);
      for (const line of wrapped) {
        contentLines.push({ size: 10, bold: false, text: line });
      }
      contentLines.push({ size: 8, bold: false, text: '' });
    }
    if (chapter.keyPoints && chapter.keyPoints.length > 0) {
      contentLines.push({ size: 10, bold: true, text: 'Key Takeaways:' });
      for (const pt of chapter.keyPoints) {
        const wrapped = wrapText(`- ${pt}`, 80);
        for (const line of wrapped) {
          contentLines.push({ size: 9.5, bold: false, text: line });
        }
      }
      contentLines.push({ size: 8, bold: false, text: '' });
    }
    contentLines.push({ size: 8, bold: false, text: '' });
  }

  // Paginate lines (approx 46 lines per US Letter page)
  const pages = [];
  let currentPage = [];
  let y = 742;
  for (const item of contentLines) {
    const step = item.size + 5;
    if (y - step < 56) {
      pages.push(currentPage);
      currentPage = [];
      y = 742;
    }
    currentPage.push({ ...item, y });
    y -= step;
  }
  if (currentPage.length) pages.push(currentPage);
  if (pages.length === 0) pages.push([{ size: 12, bold: true, text: 'VidyaSetu Study Pack', y: 742 }]);

  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  // 1: Catalog, 2: Pages (placeholder), 3: Regular Font, 4: Bold Font
  addObj(''); // 1
  addObj(''); // 2
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds = [];
  pages.forEach((lines, idx) => {
    const streamParts = ['BT'];
    for (const ln of lines) {
      const font = ln.bold ? '/F2' : '/F1';
      streamParts.push(`${font} ${ln.size} Tf`);
      streamParts.push(`1 0 0 1 50 ${ln.y} Tm`);
      streamParts.push(`(${ln.text}) Tj`);
    }
    streamParts.push('/F1 8 Tf');
    streamParts.push(`1 0 0 1 50 32 Tm`);
    streamParts.push(`(VidyaSetu Offline Study Pack  |  Team Quad Core - PS 39  |  Page ${idx + 1} of ${pages.length}) Tj`);
    streamParts.push('ET');
    const stream = streamParts.join('\n');
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  });

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadBookPdf(book) {
  const blob = buildStudyGuidePdf(book);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (book.titleEn || book.title || 'vidyasetu-book')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  a.href = url;
  a.download = `${safeName}-grade-${book.grade}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
