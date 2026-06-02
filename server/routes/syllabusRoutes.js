const express = require('express');
const multer = require('multer');
const router = express.Router();
const upload = multer(); // memory storage

const controller = require('../controllers/syllabusController');

// Admin upload (parse only) - returns parsed JSON preview
router.post('/admin/upload', upload.single('file'), controller.uploadAndParse);

// Save parsed JSON to DB
router.post('/admin/save', express.json(), controller.saveParsed);

// Delete course
router.delete('/admin/course/:id', controller.deleteCourse);

// Public endpoints
router.get('/courses', controller.getAllCourses);
router.get('/courses/:courseCode', controller.getCourseByCode);

module.exports = router;
