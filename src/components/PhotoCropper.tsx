import { useEffect, useRef, useState } from "react";
import { ImagePlus, RotateCcw, Trash2, Upload, ZoomIn } from "lucide-react";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface PhotoCropperProps {
  currentPhotoUrl: string;
  currentFileName: string;
  onSave: (dataUrl: string, fileName: string, blob: Blob) => Promise<void> | void;
  onRemove: () => Promise<void> | void;
}

export function PhotoCropper({
  currentPhotoUrl,
  currentFileName,
  onSave,
  onRemove,
}: PhotoCropperProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState<string>("");
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, ox: 0, oy: 0 });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!sourceUrl) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setLoadedImg(img);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.onerror = () => {
      setError("Could not decode the selected image. Please try another file.");
      setSourceUrl(null);
    };
    img.src = sourceUrl;
  }, [sourceUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#0e1728";
    ctx.fillRect(0, 0, size, size);

    const coverScale = Math.max(size / loadedImg.width, size / loadedImg.height);
    const drawW = loadedImg.width * coverScale * zoom;
    const drawH = loadedImg.height * coverScale * zoom;
    const x = (size - drawW) / 2 + offsetX;
    const y = (size - drawH) / 2 + offsetY;

    ctx.drawImage(loadedImg, x, y, drawW, drawH);
  }, [loadedImg, zoom, offsetX, offsetY]);

  function handleFileSelect(file: File | undefined) {
    setError(null);
    setConfirmRemove(false);
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError("Invalid file type. Please choose a JPG, JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("File is too large. Maximum allowed size is 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSourceUrl(reader.result);
        setSourceName(file.name);
      }
    };
    reader.onerror = () => setError("Could not read the selected image file.");
    reader.readAsDataURL(file);
  }

  function handleCancel() {
    setSourceUrl(null);
    setSourceName("");
    setError(null);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleConfirmSave() {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;
    setSaving(true);
    setError(null);
    try {
      const dataUrl = canvas.toDataURL("image/webp", 0.9);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Image export failed."))),
          "image/webp",
          0.9,
        );
      });
      await onSave(dataUrl, sourceName || "profile-photo.webp", blob);
      handleCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save cropped photo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="kicker">Profile Photo</p>
          <h3 className="mt-1 text-lg font-semibold">Upload, crop, and manage your photo</h3>
          <p className="muted mt-1 text-sm">
            Accepts JPG, JPEG, PNG, or WEBP up to 5 MB. Your current photo stays active until you click Save Photo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="sr-only"
            id="profile-photo-input"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={16} />
            {currentPhotoUrl ? "Replace Photo" : "Upload Photo"}
          </button>
          {currentPhotoUrl && !sourceUrl ? (
            confirmRemove ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={async () => {
                    await onRemove();
                    setConfirmRemove(false);
                  }}
                >
                  Confirm Remove
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setConfirmRemove(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmRemove(true)}
              >
                <Trash2 size={16} />
                Remove
              </button>
            )
          ) : null}
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border px-4 py-3 text-sm"
          style={{
            borderColor: "var(--accent)",
            background: "color-mix(in srgb, var(--accent) 12%, transparent)",
          }}
        >
          {error}
        </p>
      ) : null}

      {sourceUrl ? (
        <div className="mt-5 grid gap-6 md:grid-cols-[260px_1fr]">
          <div className="flex flex-col items-center gap-3">
            <div
              className="relative h-60 w-60 overflow-hidden rounded-full border-2 shadow-lg select-none"
              style={{
                borderColor: "var(--accent)",
                cursor: dragging ? "grabbing" : "grab",
                touchAction: "none",
              }}
              onPointerDown={(e) => {
                setDragging(true);
                setDragStart({ x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY });
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                setOffsetX(Math.max(-180, Math.min(180, dragStart.ox + (e.clientX - dragStart.x) * 1.6)));
                setOffsetY(Math.max(-180, Math.min(180, dragStart.oy + (e.clientY - dragStart.y) * 1.6)));
              }}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
            >
              <canvas ref={canvasRef} width={480} height={480} className="h-full w-full" />
            </div>
            <p className="muted text-xs">Drag inside the circle to reposition</p>
          </div>

          <div className="flex flex-col justify-center gap-4">
            <label className="block text-sm">
              <span className="flex items-center justify-between font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <ZoomIn size={15} /> Zoom
                </span>
                <span className="muted">{Math.round(zoom * 100)}%</span>
              </span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent)]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="flex justify-between font-medium">
                  <span>Horizontal</span>
                  <span className="muted">{Math.round(offsetX)}px</span>
                </span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </label>

              <label className="block text-sm">
                <span className="flex justify-between font-medium">
                  <span>Vertical</span>
                  <span className="muted">{Math.round(offsetY)}px</span>
                </span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                className="btn btn-primary"
                disabled={saving}
                onClick={handleConfirmSave}
              >
                {saving ? "Saving…" : "Save Photo"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setZoom(1);
                  setOffsetX(0);
                  setOffsetY(0);
                }}
              >
                <RotateCcw size={15} />
                Reset Crop
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-5">
          {currentPhotoUrl ? (
            <img
              src={currentPhotoUrl}
              alt="Current saved profile"
              className="h-28 w-28 rounded-full border-2 object-cover shadow-md"
              style={{ borderColor: "var(--accent)" }}
            />
          ) : (
            <div
              className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-dashed text-center"
              style={{ borderColor: "var(--line)", background: "var(--bg)" }}
            >
              <ImagePlus size={24} className="muted" />
              <span className="muted mt-1 text-[11px]">No photo</span>
            </div>
          )}
          <div className="text-sm">
            <p className="font-medium">
              {currentPhotoUrl ? currentFileName || "Saved profile photo" : "Using default placeholder"}
            </p>
            <p className="muted mt-1">
              {currentPhotoUrl
                ? "This photo is displayed prominently in your public Home / Hero section."
                : "Upload a portrait photo to personalize your Home / Hero section."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
