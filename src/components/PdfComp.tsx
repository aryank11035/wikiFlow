import * as pdfjsLib from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

export default function PdfComp({ pdf }: { pdf: string }) {
  const [pdfDimension, setPdfDimension] = useState({ width: 0, height: 0 });
  const canvasLayer = useRef<HTMLCanvasElement | null>(null);
  const textLayer = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadingTask = pdfjsLib.getDocument(pdf);

    loadingTask.promise
      .then((docProxy: pdfjsLib.PDFDocumentProxy) => docProxy.getPage(1))
      .then((page: pdfjsLib.PDFPageProxy) => {
        if (cancelled) return;
        const viewport = page.getViewport({ scale: 1.34 });
        const { width, height, scale } = viewport;
        setPdfDimension({ width, height });

        const canvas = canvasLayer.current;
        if (canvas) {
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext('2d');
          if (context) {
            page.render({ canvas, canvasContext: context, viewport });
          }
        }

        const textDiv = textLayer.current;
        if (textDiv) {
          textDiv.innerHTML = '';
          textDiv.style.setProperty('--total-scale-factor', `${scale}`);
          page.getTextContent().then((content) => {
            if (cancelled) return;
            const renderTask = new pdfjsLib.TextLayer({
              container: textDiv,
              textContentSource: content,
              viewport: viewport.clone({ dontFlip: true }),
            });
            return renderTask.render();
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.log(error);
        }
      });

    return () => {
      cancelled = true;
      loadingTask.destroy().catch(() => {});
    };
  }, [pdf]);

  return (
    <div className="pdf_layers nodrag border border-neutral-300 shadow-2xl">
      <div
        className="pdf_layers_canvas"
        style={{
          width: pdfDimension.width,
          height: pdfDimension.height,
        }}
      >
        <canvas ref={canvasLayer} />
        <div ref={textLayer} className="pdf_layers_text" />
      </div>
    </div>
  );
}
