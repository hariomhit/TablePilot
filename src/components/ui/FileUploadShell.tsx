"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { Button } from "./Button";

export interface FileUploadShellProps {
  label?: string;
  accept?: string;
  maxSizeMb?: number;
  onFileSelect?: (file: File) => void;
  helperText?: string;
  className?: string;
}

export const FileUploadShell: React.FC<FileUploadShellProps> = ({
  label = "Upload Document",
  accept = ".pdf,image/*",
  maxSizeMb = 10,
  onFileSelect,
  helperText = "PDF, JPEG or PNG up to 10MB",
  className = "",
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      onFileSelect?.(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      onFileSelect?.(file);
    }
  };

  return (
    <div className={`w-full flex flex-col gap-2 ${className}`}>
      {label && (
        <span className="text-xs font-semibold uppercase tracking-wider text-mainText">
          {label}
        </span>
      )}

      {selectedFile ? (
        <div className="flex items-center justify-between p-3.5 rounded-tp border border-tpBorder bg-white shadow-fine">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded bg-roseSurface flex items-center justify-center text-burgundy flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-mainText truncate">
                {selectedFile.name}
              </span>
              <span className="text-xs text-mainText-muted">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
            className="p-1 rounded text-mainText-muted hover:text-red-700"
            aria-label="Remove selected file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center p-6 sm:p-8 rounded-tp-lg border-2 border-dashed transition-colors cursor-pointer text-center ${
            dragActive
              ? "border-burgundy bg-roseSurface/50"
              : "border-tpBorder hover:border-tpBorder-strong bg-white/70"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleChange}
            className="hidden"
          />
          <div className="w-10 h-10 rounded-full bg-canvas-subtle flex items-center justify-center text-burgundy mb-2.5">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-mainText mb-1">
            Click to upload or drag & drop
          </p>
          <p className="text-xs text-mainText-muted">{helperText}</p>
        </div>
      )}
    </div>
  );
};
