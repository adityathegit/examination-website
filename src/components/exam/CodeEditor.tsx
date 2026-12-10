"use client";
import Editor from "@monaco-editor/react";
export function CodeEditor({ value, onChange, language = "javascript" }:
 { value: string; onChange: (v: string) => void; language?: string }) {
 return <Editor height="360px" language={language} value={value}
 onChange={(v) => onChange(v ?? "")} options={{ minimap: { enabled: false } }} />;
}