import React, { useState, useEffect, useRef } from "react";
import { Upload, Video, CheckCircle, AlertCircle, Play, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface VideoFile {
  name: string;
  url: string;
}

export default function App() {
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const response = await fetch("/api/videos");
      if (response.ok) {
        const data = await response.json();
        setVideos(data);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setStatus({ type: "error", message: "Por favor selecciona un video." });
      return;
    }

    setUploading(true);
    setStatus({ type: null, message: "" });

    const formData = new FormData();
    formData.append("video", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setStatus({ type: "success", message: "¡Video subido con éxito!" });
        if (fileInputRef.current) fileInputRef.current.value = "";
        fetchVideos();
      } else {
        setStatus({ type: "error", message: result.error || "Error al subir el video." });
      }
    } catch (error) {
      setStatus({ type: "error", message: "Error de conexión con el servidor." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
          >
            Video <span className="text-emerald-600">Vault</span>
          </motion.h1>
          <p className="text-zinc-500">Sube y guarda tus videos favoritos en la carpeta local.</p>
        </header>

        <section className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6 mb-12">
          <form onSubmit={handleUpload} className="space-y-6">
            <div className="relative group">
              <input
                type="file"
                ref={fileInputRef}
                accept="video/*"
                className="hidden"
                id="video-upload"
                onChange={() => setStatus({ type: null, message: "" })}
              />
              <label
                htmlFor="video-upload"
                className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-zinc-300 rounded-xl cursor-pointer bg-zinc-50 hover:bg-zinc-100 hover:border-emerald-400 transition-all group"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-10 h-10 mb-3 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
                  <p className="mb-2 text-sm text-zinc-600">
                    <span className="font-semibold">Haz clic para subir</span> o arrastra y suelta
                  </p>
                  <p className="text-xs text-zinc-500">MP4, WebM, OGG (Máx. 100MB)</p>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <AnimatePresence mode="wait">
                  {status.type && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className={`flex items-center gap-2 text-sm font-medium ${
                        status.type === "success" ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {status.type === "success" ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <AlertCircle className="w-4 h-4" />
                      )}
                      {status.message}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button
                type="submit"
                disabled={uploading}
                className={`px-6 py-2.5 rounded-lg font-semibold text-white transition-all flex items-center gap-2 ${
                  uploading
                    ? "bg-zinc-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 shadow-md hover:shadow-lg active:scale-95"
                }`}
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Subiendo...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Subir Video
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Video className="w-6 h-6 text-emerald-600" />
              Tus Videos
            </h2>
            <span className="text-sm text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full">
              {videos.length} {videos.length === 1 ? "video" : "videos"}
            </span>
          </div>

          {videos.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-zinc-200 border-dashed">
              <Play className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
              <p className="text-zinc-400">Aún no has subido ningún video.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {videos.map((video, index) => (
                <motion.div
                  key={video.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-xl overflow-hidden border border-zinc-200 shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="aspect-video bg-black relative">
                    <video
                      src={video.url}
                      className="w-full h-full object-contain"
                      controls
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div className="truncate flex-1 mr-4">
                      <p className="text-sm font-medium text-zinc-900 truncate" title={video.name}>
                        {video.name}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
