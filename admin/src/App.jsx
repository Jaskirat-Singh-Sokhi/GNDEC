import React, { useState, useEffect } from 'react'
import UploadPage from './pages/UploadPage'
import ManageCourses from './pages/ManageCourses'

export default function App() {

  useEffect(() => {
    if (!document.getElementById("tailwind-cdn")) {
      const script = document.createElement("script");
      script.id = "tailwind-cdn";
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  const [route, setRoute] = useState('upload')

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-white shadow-md px-6 py-4 flex gap-3">
        <button
          onClick={() => setRoute('upload')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            route === 'upload'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Upload
        </button>

        <button
          onClick={() => setRoute('manage')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            route === 'manage'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Manage Courses
        </button>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {route === 'upload' ? <UploadPage /> : <ManageCourses />}
      </main>

    </div>
  )
}