import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface AutoShrinkTextProps {
  text: string;
  maxFontSize: number;
  minFontSize: number;
  className?: string;
  style?: React.CSSProperties;
}

export const AutoShrinkText: React.FC<AutoShrinkTextProps> = ({
  text,
  maxFontSize,
  minFontSize,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState<number>(maxFontSize);

  const fitText = useCallback(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) return;

    const availableWidth = container.clientWidth;
    if (availableWidth <= 0) return;

    // Binary search / precision step for exact single-line fit
    let low = minFontSize;
    let high = maxFontSize;
    let best = minFontSize;

    // Fast check at max size first
    textEl.style.fontSize = `${maxFontSize}px`;
    if (textEl.scrollWidth <= availableWidth) {
      setFontSize(maxFontSize);
      return;
    }

    while (high - low > 0.4) {
      const mid = (low + high) / 2;
      textEl.style.fontSize = `${mid}px`;
      if (textEl.scrollWidth <= availableWidth) {
        best = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    const finalSize = Math.max(minFontSize, Math.floor(best * 10) / 10);
    textEl.style.fontSize = `${finalSize}px`;
    setFontSize(finalSize);
  }, [text, maxFontSize, minFontSize]);

  useLayoutEffect(() => {
    fitText();
  }, [fitText]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    const ro = new ResizeObserver(() => {
      if (active) fitText();
    });
    ro.observe(container);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) fitText();
      });
    }

    window.addEventListener('beforeprint', fitText);

    return () => {
      active = false;
      ro.disconnect();
      window.removeEventListener('beforeprint', fitText);
    };
  }, [fitText]);

  return (
    <div
      ref={containerRef}
      className="w-full flex justify-center items-center overflow-hidden"
    >
      <span
        ref={textRef}
        className={`whitespace-nowrap text-center leading-tight inline-block ${className}`}
        style={{
          ...style,
          fontSize: `${fontSize}px`,
        }}
      >
        {text}
      </span>
    </div>
  );
};
