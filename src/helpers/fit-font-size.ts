interface FitFontSizeOptions {
  text: string;
  containerWidth: number;
  containerHeight: number;
  maxSize?: number;
  minSize?: number;
  step?: number;
}

/**
 * Measures wrapped text inside an offscreen div and steps the font size down
 * until it fits within the container height.
 */
export function fitFontSizeToContainer({
  text,
  containerWidth,
  containerHeight,
  maxSize = 18,
  minSize = 8,
  step = 0.5,
}: FitFontSizeOptions): number {
  const measureDiv = document.createElement('div');
  measureDiv.style.position = 'absolute';
  measureDiv.style.visibility = 'hidden';
  measureDiv.style.whiteSpace = 'pre-wrap';
  measureDiv.style.wordWrap = 'break-word';
  measureDiv.style.padding = '1rem';
  measureDiv.style.width = `${containerWidth}px`;
  measureDiv.style.fontWeight = '600';
  measureDiv.textContent = text || 'A';
  document.body.appendChild(measureDiv);

  let currentSize = maxSize;
  try {
    while (currentSize > minSize) {
      measureDiv.style.fontSize = `${currentSize}px`;
      if (measureDiv.scrollHeight <= containerHeight) {
        break;
      }
      currentSize -= step;
    }
  } finally {
    document.body.removeChild(measureDiv);
  }

  return currentSize;
}
