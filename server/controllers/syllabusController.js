// const pdf = require('pdf-parse');
// const Course = require('../models/Course');
// const { parseSyllabusText } = require('../parser/syllabusParser');

// // Parses uploaded PDF and returns parsed data (does NOT persist).
// async function uploadAndParse(req, res) {
//   try {
//     if (!req.file || !req.file.buffer) return res.status(400).json({ error: 'No file uploaded' });

//     const data = await pdf(req.file.buffer);
//     const text = data.text || '';

//     const parsed = parseSyllabusText(text); // returns array of courses

//     return res.json({ parsed });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'Failed to parse PDF' });
//   }
// }

// // Saves parsed JSON (from client) into database. Accepts single course or array.
// async function saveParsed(req, res) {
//   try {
//     const payload = req.body;

//     if (!payload) {
//       return res.status(400).json({ error: 'No payload' });
//     }

//     const courses = Array.isArray(payload)
//       ? payload
//       : (payload.parsed || [payload]);

//     const saved = [];

//     for (const c of courses) {

//       const doc = await Course.findOneAndUpdate(
//         { courseCode: c.courseCode },   // match existing course

//         {
//           courseCode: c.courseCode || '',
//           courseName: c.courseName || '',
//           semester: c.semester || '',
//           courseOutcomes: c.courseOutcomes || [],
//           units: c.units || []
//         },

//         {
//           new: true,     // return updated doc
//           upsert: true,  // create if not exists
//           runValidators: true
//         }
//       );

//       saved.push(doc);
//     }

//     return res.json({ saved });

//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'Failed to save courses' });
//   }
// }

// async function getAllCourses(req, res) {
//   try {
//     const courses = await Course.find().sort({ createdAt: -1 });
//     return res.json({ courses });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'Failed to fetch courses' });
//   }
// }

// async function getCourseByCode(req, res) {
//   try {
//     const { courseCode } = req.params;
//     const course = await Course.findOne({ courseCode });
//     if (!course) return res.status(404).json({ error: 'Course not found' });
//     return res.json({ course });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'Failed to fetch course' });
//   }
// }

// async function deleteCourse(req, res) {
//   try {
//     const { id } = req.params;
//     const result = await Course.findByIdAndDelete(id);
//     if (!result) return res.status(404).json({ error: 'Course not found' });
//     return res.json({ success: true });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'Failed to delete course' });
//   }
// }

// module.exports = {
//   uploadAndParse,
//   saveParsed,
//   getAllCourses,
//   getCourseByCode,
//   deleteCourse
// };


const pdf = require('pdf-parse');
const Course = require('../models/Course');
const { parseSyllabusText } = require('../parser/syllabusParser');

// Upload PDF → parse → return structured JSON
async function uploadAndParse(req, res) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const data = await pdf(req.file.buffer);
    const text = data.text || '';

    const parsed = parseSyllabusText(text);

    return res.json({ parsed });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to parse PDF' });
  }
}


// Save parsed courses into DB
async function saveParsed(req, res) {
  try {
    const payload = req.body;

    if (!payload) {
      return res.status(400).json({ error: 'No payload' });
    }

    const courses = Array.isArray(payload)
      ? payload
      : (payload.parsed || [payload]);

    const saved = [];

    for (const c of courses) {
      if (!c.courseCode) {
        // skip invalid entries
        continue;
      }

      const updateData = {
        courseCode: (c.courseCode || '').trim(),
        courseName: (c.courseName || '').trim(),
        semester: (c.semester || '').trim(),

        courseType: (c.courseType || '').trim(),
        credits: (c.credits || '').trim(),
        teachingHours: (c.teachingHours || '').trim(),

        courseOutcomes: c.courseOutcomes || [],

        textBooks: c.textBooks || [],
        referenceBooks: c.referenceBooks || [],

        units: (c.units || []).map(u => ({
          unitNumber: (u.unitNumber || '').trim(),
          name: (u.name || '').trim(),
          duration: (u.duration || '').trim(),
          topics: (u.topics || []).filter(Boolean)
        }))
      };

      const doc = await Course.findOneAndUpdate(
        { courseCode: updateData.courseCode },
        updateData,
        {
          new: true,
          upsert: true,
          runValidators: true
        }
      );

      saved.push(doc);
    }

    return res.json({ saved });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to save courses' });
  }
}


// Get all courses
async function getAllCourses(req, res) {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    return res.json({ courses });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch courses' });
  }
}


// Get course by courseCode
async function getCourseByCode(req, res) {
  try {
    const { courseCode } = req.params;

    if (!courseCode) {
      return res.status(400).json({ error: 'courseCode required' });
    }

    const course = await Course.findOne({ courseCode });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    return res.json({ course });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch course' });
  }
}


// Delete course by Mongo ID
async function deleteCourse(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'id required' });
    }

    const result = await Course.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ error: 'Course not found' });
    }

    return res.json({ success: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to delete course' });
  }
}


module.exports = {
  uploadAndParse,
  saveParsed,
  getAllCourses,
  getCourseByCode,
  deleteCourse
};