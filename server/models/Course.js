// const mongoose = require('mongoose');

// const UnitSchema = new mongoose.Schema({
//   unitNumber: String,
//   name: String,
//   duration: String,
//   topics: [String]
// });

// const CourseSchema = new mongoose.Schema({
//   courseCode: { type: String, index: true },
//   courseName: String,
//   semester: String,
//   courseOutcomes: [String],
//   units: [UnitSchema],
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model('Course', CourseSchema);

const mongoose = require('mongoose');

const UnitSchema = new mongoose.Schema({
  unitNumber: {
    type: String,
    trim: true
  },

  name: {
    type: String,
    trim: true
  },

  duration: {
    type: String,
    trim: true
  },

  topics: [{
    type: String,
    trim: true
  }]
});


const CourseSchema = new mongoose.Schema({

  courseCode: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true
  },

  courseName: {
    type: String,
    trim: true
  },

  semester: {
    type: String,
    trim: true
  },

  courseType: {
    type: String,
    trim: true
  },

  credits: {
    type: String,
    trim: true
  },

  teachingHours: {
    type: String,
    trim: true
  },

  courseOutcomes: [{
    type: String,
    trim: true
  }],

  textBooks: [{
    type: String,
    trim: true
  }],

  referenceBooks: [{
    type: String,
    trim: true
  }],

  units: [UnitSchema],

  createdAt: {
    type: Date,
    default: Date.now
  }

});


module.exports = mongoose.model('Course', CourseSchema);