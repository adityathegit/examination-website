"use client";
import katex from "katex";
import "katex/dist/katex.min.css";

export function MathRenderer({
  latex,
  block = false,
}: {
  latex: string;
  block?: boolean;
}) {
  const html = katex.renderToString(latex, {
    displayMode: block,
    throwOnError: false,
  });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MathText({ text }: { text: string }) {
  if (!text.includes("$")) {
    return <>{text}</>;
  }

  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
          return <MathRenderer key={idx} latex={part.slice(2, -2)} block />;
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          return <MathRenderer key={idx} latex={part.slice(1, -1)} />;
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
