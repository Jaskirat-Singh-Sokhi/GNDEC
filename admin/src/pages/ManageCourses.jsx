import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function ManageCourses() {

  useEffect(() => {
    if (!document.getElementById("tailwind-cdn")) {
      const script = document.createElement("script");
      script.id = "tailwind-cdn";
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const res = await axios.get('http://localhost:5001/api/courses')
      setCourses(res.data.courses)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  const del = async (id) => {
    if (confirm('Delete this course?')) return
    
    try {
      await axios.delete(`http://localhost:5001/api/admin/course/${id}`)
      setCourses(prev => prev.filter(c => c._id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="w-full max-w-4xl">

        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Manage Courses
        </h2>

        {loading ? (
          <div className="text-gray-600">Loading courses...</div>
        ) : (
          <div className="space-y-4">

            {courses.length === 0 && (
              <div className="text-gray-500 bg-white p-4 rounded-lg shadow">
                No courses found
              </div>
            )}

            {courses.map(c => (
              <div
                key={c._id}
                className="bg-white shadow-md rounded-xl p-4 flex justify-between items-start hover:shadow-lg transition"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {c.courseCode} — {c.courseName}
                  </h3>

                  <p className="text-sm text-gray-600 mt-1">
                    Semester: <span className="font-medium">{c.semester}</span>
                  </p>
                </div>

                <button
                  onClick={() => del(c._id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm"
                >
                  Delete
                </button>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  )
}