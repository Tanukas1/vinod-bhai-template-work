'use client';

import React, { useEffect, useRef, useState } from 'react';
import type {
  GraphicTemplate,
  ImageLayer,
  ShapeLayer,
  TextLayer,
} from '@/data/platformData';

interface TemplateCanvasPreviewProps {
  template: GraphicTemplate;
  className?: string;
  interactive?: boolean;
  selectedLayerId?: string | null;
  onSelectLayer?: (id: string) => void;
  showGuides?: boolean;
}

export default function TemplateCanvasPreview({
  template,
  className = '',
  interactive = false,
  selectedLayerId = null,
  onSelectLayer,
  showGuides = false,
}: TemplateCanvasPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setScale(rect.width / 1000);
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none ${className}`}
      style={{
        aspectRatio: `${template.width} / ${template.height}`,
        backgroundColor: template.backgroundColor,
        backgroundImage: template.backgroundGradient,
      }}
      onClick={(e) => {
        if (interactive && e.target === e.currentTarget && onSelectLayer) {
          onSelectLayer('');
        }
      }}
    >
      {/* Alignment Guides when enabled in Editor */}
      {showGuides && (
        <div className="absolute inset-0 pointer-events-none z-40">
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-brass/40" />
          <div className="absolute left-0 right-0 top-1/2 h-px bg-brass/40" />
          <div className="absolute inset-[6%] border border-dashed border-brass/30" />
        </div>
      )}

      {template.layers.map((layer) => {
        if (!layer.visible) return null;
        const isSelected = interactive && selectedLayerId === layer.id;

        const baseStyle: React.CSSProperties = {
          position: 'absolute',
          left: `${layer.x}%`,
          top: `${layer.y}%`,
          width: `${layer.width}%`,
          height: `${layer.height}%`,
          opacity: layer.opacity,
          cursor: interactive ? 'pointer' : 'default',
        };

        const selectionRing = isSelected
          ? 'ring-2 ring-brass ring-offset-1 ring-offset-transparent'
          : interactive
          ? 'hover:ring-1 hover:ring-brass/60'
          : '';

        if (layer.type === 'image') {
          const imgLayer = layer as ImageLayer;
          return (
            <div
              key={layer.id}
              style={{
                ...baseStyle,
                borderRadius: `${imgLayer.borderRadius * scale}px`,
                overflow: 'hidden',
              }}
              className={selectionRing}
              onClick={(e) => {
                if (!interactive || !onSelectLayer) return;
                e.stopPropagation();
                onSelectLayer(layer.id);
              }}
            >
              <img
                src={imgLayer.src}
                alt={imgLayer.name}
                className="w-full h-full object-cover pointer-events-none"
                loading="lazy"
              />
              {imgLayer.overlayColor && imgLayer.overlayOpacity ? (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: imgLayer.overlayColor,
                    opacity: imgLayer.overlayOpacity,
                  }}
                />
              ) : null}
            </div>
          );
        }

        if (layer.type === 'shape') {
          const shapeLayer = layer as ShapeLayer;
          return (
            <div
              key={layer.id}
              style={{
                ...baseStyle,
                backgroundColor: shapeLayer.fill,
                border: shapeLayer.stroke
                  ? `${Math.max(1, (shapeLayer.strokeWidth || 1) * scale)}px solid ${shapeLayer.stroke}`
                  : undefined,
                borderRadius:
                  shapeLayer.shape === 'circle'
                    ? '9999px'
                    : `${(shapeLayer.borderRadius || 0) * scale}px`,
              }}
              className={selectionRing}
              onClick={(e) => {
                if (!interactive || !onSelectLayer) return;
                e.stopPropagation();
                onSelectLayer(layer.id);
              }}
            />
          );
        }

        const txtLayer = layer as TextLayer;
        const computedFontPx = Math.max(6, txtLayer.fontSize * scale);
        return (
          <div
            key={layer.id}
            style={{
              ...baseStyle,
              fontFamily: `"${txtLayer.fontFamily}", Georgia, sans-serif`,
              fontSize: `${computedFontPx}px`,
              fontWeight: txtLayer.fontWeight,
              fontStyle: txtLayer.italic ? 'italic' : 'normal',
              color: txtLayer.color,
              textAlign: txtLayer.textAlign,
              letterSpacing: `${txtLayer.letterSpacing / 100}em`,
              lineHeight: txtLayer.lineHeight,
              textTransform: txtLayer.uppercase ? 'uppercase' : 'none',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
            className={selectionRing}
            onClick={(e) => {
              if (!interactive || !onSelectLayer) return;
              e.stopPropagation();
              onSelectLayer(layer.id);
            }}
          >
            {txtLayer.text}
          </div>
        );
      })}
    </div>
  );
}
