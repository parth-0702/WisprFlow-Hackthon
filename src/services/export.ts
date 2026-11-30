import { recipientBlock, type Letter } from '../../shared/letter';
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export async function createWordBlob(l: Letter) {
  const { Document, Paragraph, TextRun, Packer, AlignmentType } = await import('docx');
  const font =
    l.language === 'hi'
      ? 'Noto Sans Devanagari'
      : l.language === 'gu'
        ? 'Noto Sans Gujarati'
        : 'Times New Roman';
  const p = (text: string, bold = false, rightAligned = false) =>
    new Paragraph({
      alignment: rightAligned ? AlignmentType.RIGHT : AlignmentType.LEFT,
      spacing: { after: 240, line: 320 },
      children: text
        .split('\n')
        .map((line, i) => new TextRun({ text: line, bold, font, size: 24, break: i ? 1 : 0 })),
    });
  const doc = new Document({
    creator: '',
    title: l.subject,
    styles: { default: { document: { run: { font, size: 24 } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        children: [
          p(l.date, false, true),
          p(recipientBlock(l)),
          p(l.subject, true),
          p(l.salutation),
          ...l.bodyParagraphs.map((t) => p(t)),
          p(l.closing),
          p(l.signatureName, true),
          ...(l.senderDetails ? [p(l.senderDetails)] : []),
        ],
      },
    ],
  });
  return Packer.toBlob(doc);
}
export async function downloadDocx(l: Letter) {
  download(await createWordBlob(l), `BolPatra-${l.letterType}.docx`);
}
export async function downloadPdf(element: HTMLElement, l: Letter) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ]);
  await document.fonts.ready;
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.cssText =
    'position:absolute;left:-10000px;top:0;width:794px;min-height:0;height:auto;padding:0 90px;background:white;box-shadow:none;transform:none;font-size:16px;';
  document.body.appendChild(clone);
  try {
    const documentBounds = clone.getBoundingClientRect();
    const rendered = await html2canvas(clone, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
    });
    const scale = rendered.width / documentBounds.width;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    let y = 25;
    for (const child of Array.from(clone.children)) {
      const el = child as HTMLElement;
      const bounds = el.getBoundingClientRect();
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bounds.width * scale);
      canvas.height = Math.round(bounds.height * scale);
      if (!canvas.width || !canvas.height) continue;
      canvas
        .getContext('2d')!
        .drawImage(
          rendered,
          (bounds.left - documentBounds.left) * scale,
          (bounds.top - documentBounds.top) * scale,
          canvas.width,
          canvas.height,
          0,
          0,
          canvas.width,
          canvas.height,
        );
      const height = (canvas.height / canvas.width) * 162;
      if (y > 258 || (height < 247 && height > 272 - y)) {
        pdf.addPage();
        y = 25;
      }
      let offset = 0;
      while (offset < height) {
        const available = 272 - y;
        let segment = Math.min(height - offset, available);
        if (offset + segment < height) {
          const boundary = Math.floor(((offset + segment) / 162) * canvas.width);
          const scanHeight = Math.min(80, boundary);
          const pixels = canvas
            .getContext('2d')!
            .getImageData(0, boundary - scanHeight, canvas.width, scanHeight).data;
          for (let row = scanHeight - 1; row >= 0; row--) {
            let blank = true;
            for (let x = 0; x < canvas.width; x++) {
              const index = (row * canvas.width + x) * 4;
              if (pixels[index] < 245 || pixels[index + 1] < 245 || pixels[index + 2] < 245) {
                blank = false;
                break;
              }
            }
            if (blank) {
              segment = ((boundary - scanHeight + row) / canvas.width) * 162 - offset;
              break;
            }
          }
        }
        const slice = document.createElement('canvas');
        slice.width = canvas.width;
        slice.height = Math.ceil((segment / 162) * canvas.width);
        const ctx = slice.getContext('2d')!;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, slice.width, slice.height);
        ctx.drawImage(
          canvas,
          0,
          (offset / 162) * canvas.width,
          canvas.width,
          slice.height,
          0,
          0,
          canvas.width,
          slice.height,
        );
        pdf.addImage(slice.toDataURL('image/jpeg', 0.94), 'JPEG', 24, y, 162, segment);
        offset += segment;
        y += segment;
        if (offset < height) {
          pdf.addPage();
          y = 25;
        }
      }
      y += 6;
    }
    pdf.save(`BolPatra-${l.letterType}.pdf`);
  } finally {
    clone.remove();
  }
}
