import React, { useId, useLayoutEffect, useRef } from 'react';
import { OUTPUT_STYLE_IDS, type OutputStyleId } from '../core/types.js';
import { fillGlassMap, glassSpring, GLASS_DISPLACEMENT, GLASS_RADIUS } from './glass.js';

interface StylePickerProps {
  value: OutputStyleId | null;
  onChange: (value: OutputStyleId) => void;
  t: (key: string) => string;
}

export function StylePicker({ value, onChange, t }: StylePickerProps) {
  const name = useId();
  const filterId = `dos-refraction-${name.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const gridRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const mapRef = useRef<SVGFEImageElement>(null);
  const motion = useRef<Animation | undefined>(undefined);

  useLayoutEffect(() => {
    return () => motion.current?.cancel();
  }, []);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const lens = lensRef.current;
    const map = mapRef.current;
    const active = grid?.querySelector<HTMLElement>('.dos-style-option.is-active');
    if (value === null || !grid || !lens || !map || !active) return;

    const placeLens = (animate: boolean) => {
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = active;
      if (!offsetWidth || !offsetHeight) return;
      const left = `${offsetLeft}px`;
      const top = `${offsetTop}px`;
      const width = `${offsetWidth}px`;
      const height = `${offsetHeight}px`;
      const resize = lens.style.width !== width || lens.style.height !== height;
      if (!resize && lens.style.left === left && lens.style.top === top) return;

      const previous = lens.style.visibility === 'visible' ? lens.getBoundingClientRect() : null;
      motion.current?.cancel();
      Object.assign(lens.style, { left, top, width, height, visibility: 'visible' });
      if (resize) {
        const canvas = document.createElement('canvas');
        canvas.width = offsetWidth;
        canvas.height = offsetHeight;
        const context = canvas.getContext('2d');
        if (context) {
          const image = context.createImageData(offsetWidth, offsetHeight);
          fillGlassMap(image);
          context.putImageData(image, 0, 0);
          map.setAttribute('width', String(offsetWidth));
          map.setAttribute('height', String(offsetHeight));
          map.setAttribute('href', canvas.toDataURL());
          lens.style.setProperty('--dos-refraction', `url("#${filterId}")`);
        }
      }
      if (!animate || !previous?.width || !previous.height || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const next = lens.getBoundingClientRect();
      const deltaX = previous.left + (previous.width - next.width) / 2 - next.left;
      const deltaY = previous.top + (previous.height - next.height) / 2 - next.top;
      const horizontal = Math.abs(deltaX) >= Math.abs(deltaY);
      motion.current = lens.animate(Array.from({ length: 33 }, (_, frame) => {
        const progress = frame / 32;
        const remaining = glassSpring(progress);
        const wave = frame === 32 ? 0 : Math.sin(7.4 * progress) * Math.exp(-4.1 * progress);
        const shift = (delta: number) => remaining >= 0 ? delta * remaining : Math.max(-10, Math.min(10, delta * remaining));
        const scaleX = 1 + (previous.width / next.width - 1) * remaining + wave * (horizontal ? 0.26 : -0.13);
        const scaleY = 1 + (previous.height / next.height - 1) * remaining + wave * (horizontal ? -0.13 : 0.26);
        return { transform: `translate(${shift(deltaX)}px, ${shift(deltaY)}px) scale(${scaleX}, ${scaleY})` };
      }), { duration: 490 });
    };

    placeLens(true);
    const observer = new ResizeObserver(() => placeLens(false));
    observer.observe(grid);
    for (const tile of grid.querySelectorAll('.dos-style-option')) observer.observe(tile);
    return () => observer.disconnect();
  }, [filterId, value]);

  return (
    <div className="dos-style-card" role="radiogroup" aria-label={t('settings.title')}>
      <svg className="dos-optics" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage ref={mapRef} preserveAspectRatio="none" result="glassMap" />
            <feDisplacementMap in="SourceGraphic" in2="glassMap" scale={GLASS_DISPLACEMENT} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div className="dos-style-grid" ref={gridRef} style={{ '--dos-lens-radius': `${GLASS_RADIUS}px` } as React.CSSProperties}>
        <span className="dos-style-lens" ref={lensRef} aria-hidden="true" />
        {OUTPUT_STYLE_IDS.map((id) => (
          <label key={id} className={`dos-style-option${value === id ? ' is-active' : ''}`}>
            <input type="radio" name={name} checked={value === id} disabled={value === null}
              aria-labelledby={`${name}-${id}-name`} aria-describedby={`${name}-${id}-desc`}
              onChange={() => onChange(id)} />
            <span className="dos-style-name" id={`${name}-${id}-name`}>{t(`style.${id}.label`)}</span>
            <span className="dos-style-desc" id={`${name}-${id}-desc`}>{t(`style.${id}.desc`)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
