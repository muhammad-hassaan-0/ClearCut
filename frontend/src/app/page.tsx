"use client";

import Image from "next/image";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

function getFilenameFromHeader(header: string | null, fallback: string): string {
  if (!header) {
    return fallback;
  }

  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }

  const asciiMatch = header.match(/filename="?([^";]+)"?/i);
  return asciiMatch?.[1] || fallback;
}

export default function Home() {
  const [mode, setMode] = useState<"quality" | "speed">("quality");
  const [file, setFile] = useState<File | null>(null);
  const [inputPreviewUrl, setInputPreviewUrl] = useState<string | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [resultFilename, setResultFilename] = useState("no-background.png");
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const hasResult = Boolean(resultPreviewUrl);

  useEffect(() => {
    return () => {
      if (inputPreviewUrl) {
        URL.revokeObjectURL(inputPreviewUrl);
      }
    };
  }, [inputPreviewUrl]);

  useEffect(() => {
    return () => {
      if (resultPreviewUrl) {
        URL.revokeObjectURL(resultPreviewUrl);
      }
    };
  }, [resultPreviewUrl]);

  const inputLabel = useMemo(() => {
    if (!file) {
      return "Choose image";
    }
    return file.name.length > 34 ? `${file.name.slice(0, 34)}...` : file.name;
  }, [file]);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] || null;
    setError(null);

    if (resultPreviewUrl) {
      URL.revokeObjectURL(resultPreviewUrl);
      setResultPreviewUrl(null);
    }

    if (!nextFile) {
      setFile(null);
      if (inputPreviewUrl) {
        URL.revokeObjectURL(inputPreviewUrl);
        setInputPreviewUrl(null);
      }
      return;
    }

    if (!nextFile.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    if (inputPreviewUrl) {
      URL.revokeObjectURL(inputPreviewUrl);
    }

    setFile(nextFile);
    setInputPreviewUrl(URL.createObjectURL(nextFile));
    setResultFilename(`${nextFile.name.replace(/\.[^.]+$/, "")}-no-bg.png`);
  };

  const processImage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file) {
      setError("Upload an image first.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mode", mode);

      const response = await fetch(`${API_BASE_URL}/api/remove-bg`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let message = "Failed to remove background.";
        try {
          const payload = await response.json();
          if (payload?.detail) {
            message = String(payload.detail);
          }
        } catch {
          const text = await response.text();
          if (text) {
            message = text;
          }
        }
        throw new Error(message);
      }

      const resultBlob = await response.blob();
      const nextPreviewUrl = URL.createObjectURL(resultBlob);
      const contentDisposition = response.headers.get("content-disposition");

      if (resultPreviewUrl) {
        URL.revokeObjectURL(resultPreviewUrl);
      }

      setResultPreviewUrl(nextPreviewUrl);
      setResultFilename(
        getFilenameFromHeader(
          contentDisposition,
          `${file.name.replace(/\.[^.]+$/, "")}-no-bg.png`,
        ),
      );
    } catch (processingError) {
      const message =
        processingError instanceof Error
          ? processingError.message
          : "Something went wrong while processing the image.";
      setError(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.kicker}>AI IMAGE TOOL</p>
          <h1>Studio-grade background remover</h1>
          <p>
            Upload a photo and get a high-quality transparent PNG at original resolution.
          </p>
        </header>

        <section className={styles.panel}>
          <form onSubmit={processImage} className={styles.form}>
            <div className={styles.modeSelector} role="group" aria-label="Processing mode">
              <button
                type="button"
                className={`${styles.modeButton} ${mode === "quality" ? styles.modeButtonActive : ""}`}
                onClick={() => setMode("quality")}
                disabled={isProcessing}
              >
                Quality
              </button>
              <button
                type="button"
                className={`${styles.modeButton} ${mode === "speed" ? styles.modeButtonActive : ""}`}
                onClick={() => setMode("speed")}
                disabled={isProcessing}
              >
                Speed
              </button>
            </div>

            <label htmlFor="image-upload" className={styles.fileInputLabel}>
              {inputLabel}
            </label>
            <input
              id="image-upload"
              className={styles.fileInput}
              type="file"
              accept="image/*"
              onChange={onFileChange}
            />

            <button type="submit" className={styles.primaryButton} disabled={!file || isProcessing}>
              {isProcessing ? (
                <span className={styles.buttonContent}>
                  <span className={styles.spinner} aria-hidden="true" />
                  Removing background...
                </span>
              ) : (
                "Remove background"
              )}
            </button>

            {isProcessing && <p className={styles.processingHint}>Processing image. Usually 1-3s after warm-up.</p>}

            {!isProcessing && (
              <p className={styles.processingHint}>
                {mode === "quality"
                  ? "Quality mode selected: best cutout edges and detail retention."
                  : "Speed mode selected: faster output with lighter edge refinement."}
              </p>
            )}

            {error && <p className={styles.error}>{error}</p>}
          </form>

          <div className={styles.previews}>
            <article className={`${styles.previewCard} ${styles.previewCardInput}`}>
              <h2>Original</h2>
              <div className={`${styles.previewSurface} ${styles.previewSurfaceInput}`}>
                {inputPreviewUrl ? (
                  <Image
                    src={inputPreviewUrl}
                    alt="Uploaded preview"
                    fill
                    unoptimized
                    className={styles.previewImage}
                  />
                ) : (
                  <p>Upload an image to preview it here.</p>
                )}
              </div>
            </article>

            <div className={styles.outputColumn}>
              <article className={`${styles.previewCard} ${styles.previewCardOutput}`}>
                <h2>Result</h2>
                <div className={`${styles.previewSurface} ${styles.previewSurfaceOutput}`}>
                  {resultPreviewUrl ? (
                    <Image
                      src={resultPreviewUrl}
                      alt="Result preview"
                      fill
                      unoptimized
                      className={styles.previewImage}
                    />
                  ) : (
                    <p>Your transparent PNG will appear here.</p>
                  )}

                  {isProcessing && (
                    <div className={styles.loadingOverlay}>
                      <span className={styles.spinnerLarge} aria-hidden="true" />
                      <p>Generating transparent PNG...</p>
                    </div>
                  )}
                </div>
              </article>

              {hasResult && (
                <a
                  href={resultPreviewUrl || "#"}
                  download={resultFilename}
                  className={`${styles.secondaryButton} ${styles.outputDownload}`}
                >
                  Download PNG
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
