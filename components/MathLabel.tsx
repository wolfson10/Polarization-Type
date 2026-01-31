import React, { useMemo } from 'react';

declare global {
  interface Window {
    katex: any;
  }
}

interface MathLabelProps {
  latex: string;
  className?: string;
  display?: boolean;
}

const MathLabel: React.FC<MathLabelProps> = ({ latex, className = '', display = false }) => {
  // Use renderToString instead of render to bypass strict mode/quirks mode checks in the DOM renderer.
  // This ensures math renders even if the environment forces quirks mode.
  const html = useMemo(() => {
    if (typeof window !== 'undefined' && window.katex) {
      try {
        return window.katex.renderToString(latex, {
          throwOnError: false,
          displayMode: display,
          trust: true // allows color macros
        });
      } catch (e) {
        console.error("KaTeX rendering error:", e);
        return null;
      }
    }
    return null;
  }, [latex, display]);

  if (!html) {
    return <span className={className}>{latex}</span>;
  }

  return (
    <span 
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default MathLabel;