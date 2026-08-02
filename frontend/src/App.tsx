import { useState, useRef } from "react"
import { ThemeText, theme } from "./components/theme-kit"
import { ResultCanvas } from "./components/ResultCanvas"
import { ClusterLegend } from "./components/ClusterLegend"
import type { BoundingBox } from "./components/ResultCanvas"
import axios from "axios"

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [boxes, setBoxes] = useState<BoundingBox[] | null>(null)
  const [optimalK, setOptimalK] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0]
      setFile(selected)
      setPreviewUrl(URL.createObjectURL(selected))
      setBoxes(null)
      setOptimalK(null)
      setApiError(null)
    }
  }

  const handleProcess = async () => {
    if (!file) return
    setLoading(true)
    setApiError(null)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await axios.post("http://localhost:8000/api/detect", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      })

      setOptimalK(res.data.optimal_k)
      setBoxes(res.data.groups)
    } catch (err: any) {
      setApiError(err?.response?.data?.detail || err.message || "An error occurred.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", padding: "24px 32px", fontFamily: theme.font.body, color: theme.colors.text, overflow: "hidden" }}>

      {/* Header exactly matching Prompt Forge Aesthetic */}
      <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%", marginBottom: 24 }}>
        <div style={{ padding: "4px 14px", border: "1px solid #e5e7eb", borderRadius: 20, display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
          <ThemeText size={12} weight={600} tone="subtle">API Active: Model loaded locally</ThemeText>
        </div>

        <h1 style={{ fontSize: 56, lineHeight: 1.05, fontWeight: 500, fontFamily: "'Instrument Serif', Georgia, serif", margin: 0, letterSpacing: "-1.5px", color: "#111" }}>
          Stop labeling data.<br />
          <span style={{ fontStyle: "italic", color: "#444" }}>Cluster it.</span>
        </h1>

        <ThemeText tone="subtle" size={17} style={{ maxWidth: 640, margin: "24px 0 0", lineHeight: 1.6 }}>
          A specialized machine learning tool. Convert heavy, overlapping images into grouped bounding boxes using unsupervised K-Means cognitive mathematics.
        </ThemeText>
      </div>

      {/* 2-Column Core Layout */}
      <div style={{ width: "100%", maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "minmax(350px, 1fr) minmax(400px, 1fr)", gap: 40, alignItems: "start" }}>

        {/* Left Column (Input) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 style={{ fontSize: 24, fontWeight: 600, fontFamily: "'Instrument Serif', Georgia, serif", margin: 0 }}>Your Image</h2>

          <input type="file" accept="image/png, image/jpeg" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} />

          <div
            onClick={() => fileInputRef.current?.click()}
            style={{ width: "100%", height: 200, background: "#f8f9fa", border: "1px solid #e5e7eb", borderRadius: 12, padding: 32, cursor: "pointer", transition: "background 0.2s" }}
            onMouseOver={(e) => e.currentTarget.style.background = "#f1f5f9"}
            onMouseOut={(e) => e.currentTarget.style.background = "#f8f9fa"}
          >
            <ThemeText size={15} style={{ color: "#71717a" }}>Click to upload an image...</ThemeText>
            <ThemeText size={13} style={{ color: "#a1a1aa", marginTop: 24 }}>e.g. "A messy bowl of fruit overlapping"</ThemeText>
          </div>

          <button
            onClick={handleProcess}
            disabled={!file || loading}
            style={{ width: "100%", padding: 18, marginTop: 12, background: file && !loading ? "#111" : "#e5e7eb", color: file && !loading ? "#fff" : "#a1a1aa", borderRadius: 8, fontSize: 15, fontWeight: 600, border: "none", cursor: file && !loading ? "pointer" : "not-allowed", transition: "background 0.2s" }}
          >
            {loading ? "Forging AI Analysis..." : "Process Groups"}
          </button>
        </div>

        {/* Right Column (Output) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: 24, fontWeight: 600, fontFamily: "'Instrument Serif', Georgia, serif", margin: 0 }}>Output</h2>
            {optimalK !== null && (
              <div style={{ padding: "4px 10px", background: "#f8f9fa", color: "#111", borderRadius: 6, fontWeight: 600, fontSize: 12, border: "1px solid #e5e7eb" }}>
                K = {optimalK}
              </div>
            )}
          </div>

          <div style={{ width: "100%", minHeight: 320, background: "#fff", border: `1px ${boxes ? 'solid' : 'dashed'} #e5e7eb`, borderRadius: 12, padding: 32, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            {!previewUrl ? (
              <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                <ThemeText tone="subtle" size={14}>Your compiled result will appear here.</ThemeText>
              </div>
            ) : (
              <div style={{ width: "100%" }}>
                {apiError && (
                  <div style={{ marginBottom: 16, padding: "8px 12px", background: "#fef2f2", color: "#dc2626", borderRadius: 8, fontSize: 14, border: "1px solid #fecaca" }}>
                    Error: {apiError}
                  </div>
                )}
                {boxes ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <ResultCanvas imageSrc={previewUrl} boxes={boxes} />
                    <ClusterLegend groups={boxes} />
                  </div>
                ) : (
                  <img src={previewUrl} style={{ width: "100%", maxHeight: "35vh", objectFit: "contain", borderRadius: 8 }} />
                )}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  )
}
