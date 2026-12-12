/**
 * Generates and downloads a formatted PDF of an event's problem statements.
 * Uses dynamic import for jsPDF so it does not increase the initial bundle size.
 */
export async function downloadProblemStatementsPdf(event) {
  if (!event?.problemStatements?.length) return;

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededHeight = 12) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const writeWrapped = (text, x, lineHeight, fontStyle = 'normal', fontSize = 10, color = [30, 41, 59]) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth - (x - margin));
    lines.forEach((line) => {
      ensureSpace(lineHeight);
      doc.text(line, x, y);
      y += lineHeight;
    });
  };

  // Document Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(`SRIJAN 2026 — ${event.name}`, margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text('Official Problem Statements', margin, y);
  y += 4;

  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  event.problemStatements.forEach((ps, idx) => {
    ensureSpace(28);

    // Domain heading
    writeWrapped(`${idx + 1}. ${ps.domain}`, margin, 5.5, 'bold', 11.5, [15, 23, 42]);
    y += 1;

    // PS ID & Title
    writeWrapped(`${ps.id} – ${ps.title}`, margin, 5.5, 'bold', 10.5, [2, 132, 199]);
    y += 1.5;

    // Problem
    writeWrapped(`Problem: ${ps.problem}`, margin, 5, 'normal', 10, [30, 41, 59]);
    y += 1;

    // Challenge
    writeWrapped(`Challenge: ${ps.challenge}`, margin, 5, 'normal', 10, [30, 41, 59]);
    y += 1.5;

    // Expected features
    if (Array.isArray(ps.expectedFeatures) && ps.expectedFeatures.length > 0) {
      writeWrapped('Expected Features:', margin, 5, 'bold', 10, [15, 23, 42]);
      ps.expectedFeatures.forEach((feat) => {
        writeWrapped(`•  ${feat}`, margin + 4, 4.8, 'normal', 9.5, [51, 65, 85]);
      });
      y += 1;
    }

    // Optional note
    if (ps.note) {
      writeWrapped(`Note: ${ps.note}`, margin, 4.8, 'italic', 9.5, [100, 116, 139]);
      y += 1;
    }

    y += 5;
  });

  const safeName = (event.name || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`${safeName}-problem-statements.pdf`);
}
