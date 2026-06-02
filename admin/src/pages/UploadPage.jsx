import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function UploadPage() {

  useEffect(() => {
    if (!document.getElementById("tailwind-cdn")) {
      const script = document.createElement("script");
      script.id = "tailwind-cdn";
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  const [file, setFile] = useState(null)
  const [parsed, setParsed] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const upload = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await axios.post('http://localhost:5001/api/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setParsed(res.data.parsed)
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }

  const save = async () => {
    if (!parsed) return
    setSaving(true)
    setError(null)
    try {
      await axios.post('http://localhost:5001/api/admin/save', parsed)
      alert('Saved successfully')
      setParsed(null)
      setFile(null)
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6">

        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Upload Syllabus PDF
        </h2>

        <input
          type="file"
          accept="application/pdf"
          onChange={e => setFile(e.target.files[0])}
          className="block w-full text-sm text-gray-600 border border-gray-300 rounded-lg p-2 cursor-pointer"
        />

        <div className="flex gap-3 mt-4">
          <button
            onClick={upload}
            disabled={!file || loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {loading ? 'Parsing...' : 'Upload & Parse'}
          </button>

          <button
            onClick={save}
            disabled={!parsed || saving}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save to Database'}
          </button>
        </div>

        {error && (
          <div className="mt-4 text-red-600 font-medium">
            {error}
          </div>
        )}

        {parsed && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-700">
              Parsed Preview
            </h3>
            <pre className="bg-gray-900 text-green-200 text-xs p-4 rounded-lg overflow-auto max-h-96">
              {JSON.stringify(parsed, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}