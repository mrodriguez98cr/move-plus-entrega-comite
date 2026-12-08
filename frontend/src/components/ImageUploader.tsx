import { ChangeEvent, useRef, useState } from "react";
import { API_URL } from "../api/config";

interface ImageUploaderProps {
  onUploaded: (url: string) => void;
  label?: string;
}

export default function ImageUploader({ onUploaded, label = "Subir imagen" }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen no puede superar los 10 MB.");
      return;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      setError("Inicia sesión para subir imágenes.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      const data = new FormData();
      data.append("image", file);
      const response = await fetch(`${API_URL}/api/uploads/images/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || "No se pudo subir la imagen.");
      onUploaded(result.url);
    } catch (err: any) {
      setError(err.message || "No se pudo subir la imagen.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleChange} />
      <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="border border-[#009EE2] text-[#007bbf] px-3 py-2 rounded-md text-sm hover:bg-blue-50 disabled:opacity-50">
        {uploading ? "Subiendo..." : label}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
