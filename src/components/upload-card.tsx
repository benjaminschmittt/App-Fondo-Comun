"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, UploadCloud, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function UploadCard({
  name,
  accept,
  required,
  disabled,
  title = "Arrastrá tu archivo Excel aquí",
  hint = "o hacé click para elegirlo — solo .xlsx",
  selectedIcon: SelectedIcon = FileSpreadsheet,
}: {
  name: string;
  accept?: string;
  required?: boolean;
  disabled?: boolean;
  title?: string;
  hint?: string;
  selectedIcon?: LucideIcon;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function setFile(file: File | null) {
    setFileName(file?.name ?? null);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && inputRef.current) {
          const dt = new DataTransfer();
          dt.items.add(file);
          inputRef.current.files = dt.files;
          setFile(file);
        }
      }}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-card px-6 py-9 text-center transition-colors outline-none hover:border-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/40",
        dragOver && "border-primary bg-muted"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        required={required}
        disabled={disabled}
        className="hidden"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      {fileName ? (
        <>
          <SelectedIcon className="size-7 text-primary" />
          <div className="text-sm font-medium text-foreground">{fileName}</div>
          <div className="text-xs text-muted-foreground">
            Click o arrastrá otro archivo para cambiarlo
          </div>
        </>
      ) : (
        <>
          <UploadCloud className="size-6 text-muted-foreground" />
          <div className="font-heading text-lg text-foreground">{title}</div>
          <div className="text-xs text-muted-foreground">{hint}</div>
        </>
      )}
    </div>
  );
}
