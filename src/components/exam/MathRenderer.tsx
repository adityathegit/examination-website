"use client";
import katex from "katex";
import "katex/dist/katex.min.css";
export function MathRenderer({ latex, block = false }: { latex: string; block?: boolean }) {
 const html = katex.renderToString(latex, { displayMode: block, throwOnError: false });
 return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
