/*
  parseSyllabusText(text)

  - Splits the text into lines and processes them sequentially.
  - Detects course boundaries using "Course Code:" tokens (if present) so multiple
    courses in one PDF are handled.
  - Collects courseCode, courseName, semester, courseOutcomes and units.
  - Units are detected by lines that include "Unit" and a number (e.g. "Unit - 1"),
    and duration is detected if the same line or following line includes "hrs".
  - Topics are collected as subsequent non-empty lines until the next unit or course.

  Returns an array of course objects. Exported for reuse.
*/

function parseSyllabusText(text) {
  text = text
  .replace(/Guru Nanak Dev Engineering College/gi, '')
  .replace(/Ludhiana/gi, '')
  .replace(/Part-A/gi, '')
  .replace(/Part-B/gi, '')
  .replace(/Tech/gi, '')
  .replace(/(CSE)/gi, '')
  .replace(/Scheme - 2024/gi, '')
  .replace(/An Autonomous College under UGC Act 1956/gi, '')
  .replace(/Page\s+\d+\s+of\s+\d+/gi, '');
  
  // text = text.replace(/([a-zA-Z])-\s*\n\s*([a-zA-Z])/g, '$1$2');
  text = text
  .replace(/\r/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .replace(/-\n/g, '') // fix broken words
  .replace(/([a-z])-\s*\n\s*([a-z])/gi, '$1$2')
  .replace(/Teaching\s*\n\s*Hours/gi, 'Teaching Hours')
  .replace(/Teaching\s*Hours\s*:?\s*/gi, 'Teaching Hours: ')
  .replace(/-\n/g, '')
  .replace(/([a-z])-\s*\n\s*([a-z])/gi, '$1$2')
  .replace(/\n{3,}/g, '\n\n')
  .replace(/Teaching\s*\n\s*Hours/gi, 'Teaching Hours');

  const stopKeywords = [
    "Tutorial",
    "Tutorials",
    "Suggested Readings",
    "Recommended Books",
    "Laboratory Work",
    "Note:",
    "Instructions",
    "Advice to Students"
  ];

  for (const keyword of stopKeywords) {

    const regex = new RegExp(`${keyword}[\\s\\S]*?(?=Course Code:|$)`, 'gi');

    // text = text.replace(regex, '');
  }

  text = text.replace(/Teaching\s*\n\s*Hours\s*:?\s*/gi, 'Teaching Hours: ');

  // let lines = text
  //   .split(/\r?\n/)
  //   .map(l => l.trim())
  //   .filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''));

  // // merge broken Teaching Hours
  // // for (let i = 0; i < lines.length - 1; i++) {
  // //   if (/Teaching\s*Hours\s*:?\s*$/i.test(lines[i])) {
  // //     lines[i] = lines[i] + ' ' + lines[i + 1];
  // //     lines[i + 1] = '';
  // //   }
  // // }
  // let i = 0;
  // while (i < lines.length - 1) {
  //   if (/Teaching\s*Hours\s*:?\s*$/i.test(lines[i])) {
  //     lines[i] = lines[i] + ' ' + lines[i + 1];
  //     lines[i + 1] = '';
  //   }
  //   i++;
  // }

  // // remove empty lines after merge
  // lines = lines.filter(l => l.trim() !== '');
  let lines = text
  .replace(/\r/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .replace(/-\n/g, '') // fix hyphenated word breaks
  .replace(/([a-z])-\s*\n\s*([a-z])/gi, '$1$2') // safer word join
  .replace(/Teaching\s*\n\s*Hours/gi, 'Teaching Hours') // normalize split header
  .split(/\n/)
  .map(l => l.trim())
  .filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''));

  const courses = [];
  let current = null;
  let mode = null; // outcomes | unitTopics | textBooks | referenceBooks
  let currentUnit = null;

  const pushCourse = () => {
    if (current) {
      if (currentUnit) {
        current.units.push(currentUnit);
        currentUnit = null;
      }
      courses.push(current);
      current = null;
      mode = null;
    }
  };

  const startNewCourse = () => {
    if (current) {
      pushCourse();
    }
    current = {
      courseCode: '',
      courseName: '',
      semester: '',
      courseType: '',
      credits: '',
      teachingHours: '',
      textBooks: [],
      referenceBooks: [],
      courseOutcomes: [],
      units: [],
      createdAt: new Date()
    };
  };

  const unitHeaderRegex = /Unit\s*-?\s*(\d+)/i;
  const courseCodeRegex = /Course\s*Code\s*:\s*(.+)/i;
  const courseTitleRegex = /Course\s*Title\s*:\s*(.+)/i;
  const courseNameAltRegex = /Course\s*Name\s*:\s*(.+)/i;
  const semesterRegex = /Semester\s*:\s*(\d+)/i;
  const hrsRegex = /(\d+\.?\d*)\s*(?:\([A-Z]\))?\s*hrs?/i;
  const outcomesHeaderRegex = /Course\s*Outcomes?/i;
  const creditsRegex = /Credits?\s*:\s*(.+)/i;
  const courseTypeRegex = /Course\s*Type\s*:\s*(.+)/i;
  const teachingHoursRegex = /Teaching\s*Hours?\s*:?\s*([\s\S]*?hrs?)/i;
  const textBooksHeaderRegex = /Text\s*Books?/i;
  const referenceBooksHeaderRegex = /Reference\s*Books?/i;
  const laboratoryRegex = /Laboratory\s*Work/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect start of a course
    const cc = line.match(courseCodeRegex);
    if (cc) {
      startNewCourse();
      current.courseCode = cc[1].trim();
      mode = null;
      continue;
    }

    // If we haven't seen "Course Code:" but encounter "Course Title:" first, start a course
    const ct = line.match(courseTitleRegex) || line.match(courseNameAltRegex);
    if (ct && !current) {
      startNewCourse();
      current.courseName = ct[1].trim();
      continue;
    }

    if (!current) {
      // If still no course started but text contains a common token, initialize
      if (line.match(outcomesHeaderRegex) || line.match(unitHeaderRegex) || line.toLowerCase().includes('course')) {
        startNewCourse();
      } else {
        continue;
      }
    }

    // Course name
    if (!current.courseName) {
      const m = line.match(courseTitleRegex) || line.match(courseNameAltRegex);
      if (m) {
        current.courseName = m[1].trim();
        continue;
      }
    }

    // Semester
    const sem = line.match(semesterRegex);
    if (sem) {
      current.semester = sem[1].trim();
      continue;
    }

    // Course Outcomes header
    if (outcomesHeaderRegex.test(line)) {
      mode = 'outcomes';
      continue;
    }

    // Text Books section
    if (textBooksHeaderRegex.test(line)) {
      mode = 'textBooks';
      continue;
    }

    // Reference Books section
    if (referenceBooksHeaderRegex.test(line)) {
      mode = 'referenceBooks';
      continue;
    }

    // Ignore Laboratory Work section
    if (laboratoryRegex.test(line)) {
      mode = 'skipLab';
      continue;
    }

    // Detect unit header
    const unitMatch = line.match(unitHeaderRegex);
    if (unitMatch) {
      // finish previous unit
      if (currentUnit) {
        current.units.push(currentUnit);
      }
      currentUnit = {
        unitNumber: `Unit - ${unitMatch[1].trim()}`,
        name: '',
        duration: '',
        topics: []
      };
      mode = 'unitTopics';

      // Try to parse unit name on same line after the header
      const after = line.split(unitMatch[0])[1];
      if (after && after.trim()) {
        // Remove duration text from name
        let cleanName = after
          .replace(/^[:\-\s]+/, '')
          .replace(/\d+\s*(?:\([A-Z]\))?\s*hrs?/i, '')
          .trim();

        currentUnit.name = cleanName;
      }

      // Check for hrs on same line
      const hrs = line.match(hrsRegex);
      if (hrs) {
        currentUnit.duration = hrs[1] + ' hrs';
      }

      continue;
    }

    // Credits
    const credits = line.match(creditsRegex);
    if (credits) {
      current.credits = credits[1].trim();
      continue;
    }

    // Course Type
    const courseType = line.match(courseTypeRegex);
    if (courseType) {
      current.courseType = courseType[1].trim();
      continue;
    }

    // Teaching Hours
    // const teachingHours = line.match(teachingHoursRegex);

    // if (teachingHours) {

    //   current.teachingHours =
    //     teachingHours[1].trim();

    //   continue;
    // }
    if (line.toLowerCase().includes("teaching hours")) {
      current.teachingHours = line
        .replace(/Teaching\s*Hours\s*:?\s*/i, '')
        .trim();
      continue;
    }

    // Detect Course Outcomes lines
    if (mode === 'outcomes') {

      // Stop when unit starts
      if (line.match(unitHeaderRegex)) {
        mode = null;
        i--;
        continue;
      }

      if (line === '') continue;

      const cleaned = line
        .replace(/^CO\s*\d+[:\-\s]*/i, '')
        .replace(/^\d+[\).\s-]*/, '')
        .replace(/^[-•]\s*/, '')
        .trim();

      if (!cleaned) continue;

      // Ignore garbage
      if (/^contents?\.?$/i.test(cleaned)) {
        continue;
      }

      // First outcome
      if (current.courseOutcomes.length === 0) {
        current.courseOutcomes.push(cleaned);
        continue;
      }

      const lastIndex = current.courseOutcomes.length - 1;
      const previous = current.courseOutcomes[lastIndex];

      // If previous already ends with period,
      // start a NEW outcome
      if (previous.trim().endsWith('.')) {
        current.courseOutcomes.push(cleaned);
      } else {
        // Otherwise continue previous outcome
        current.courseOutcomes[lastIndex] += ' ' + cleaned;
      }

      continue;
    }

    // if (mode === 'textBooks') {

    //   // stop when another section begins
    //   if (
    //     referenceBooksHeaderRegex.test(line) ||
    //     unitHeaderRegex.test(line) ||
    //     laboratoryRegex.test(line)
    //   ) {
    //     mode = null;
    //     i--;
    //     continue;
    //   }

    //   if (line !== '') {
    //     current.textBooks.push(
    //       line.replace(/^\d+[\).\s-]*/, '').trim()
    //     );
    //   }

    //   continue;
    // }
    if (mode === 'textBooks') {

      // stop when another section begins
      if (
        referenceBooksHeaderRegex.test(line) ||
        unitHeaderRegex.test(line) ||
        laboratoryRegex.test(line)
      ) {
        mode = null;
        i--;
        continue;
      }

      if (line === '') continue;

      const cleaned = line
        .replace(/^\d+[\).\s-]*/, '')
        .trim();

      if (!cleaned) continue;

      // First textbook
      if (current.textBooks.length === 0) {
        current.textBooks.push(cleaned);
        continue;
      }

      const lastIndex = current.textBooks.length - 1;
      const previous = current.textBooks[lastIndex];

      // If previous ends with year or period after year,
      // start a new textbook
      const completedBook =
        /\b(19|20)\d{2}\.?$/.test(previous);

      if (completedBook) {
        current.textBooks.push(cleaned);
      } else {
        current.textBooks[lastIndex] += ' ' + cleaned;
      }

      continue;
    }

    // if (mode === 'referenceBooks') {

    //   // Stop collecting references
    //   if (
    //     line === '' ||
    //     laboratoryRegex.test(line) ||
    //     /^note/i.test(line) ||
    //     /^instructions?/i.test(line) ||
    //     /^evaluation/i.test(line)
    //   ) {
    //     mode = null;
    //     continue;
    //   }

    //   current.referenceBooks.push(
    //     line.replace(/^\d+[\).\s-]*/, '').trim()
    //   );

    //   continue;
    // }
    if (mode === 'referenceBooks') {

      // Stop collecting references
      if (
        line === '' ||
        laboratoryRegex.test(line) ||
        /^note/i.test(line) ||
        /^instructions?/i.test(line) ||
        /^evaluation/i.test(line)
      ) {
        mode = null;
        continue;
      }

      const cleaned = line
        .replace(/^\d+[\).\s-]*/, '')
        .trim();

      if (!cleaned) continue;

      // First reference
      if (current.referenceBooks.length === 0) {
        current.referenceBooks.push(cleaned);
        continue;
      }

      const lastIndex =
        current.referenceBooks.length - 1;

      const previous =
        current.referenceBooks[lastIndex];

      const completedReference =
        /\b(19|20)\d{2}\.?$/.test(previous);

      if (completedReference) {
        current.referenceBooks.push(cleaned);
      } else {
        current.referenceBooks[lastIndex] +=
          ' ' + cleaned;
      }

      continue;
    }

    if (mode === 'skipLab') {

      // stop skipping if new unit/course starts
      if (
        unitHeaderRegex.test(line) ||
        courseCodeRegex.test(line)
      ) {
        mode = null;
        i--;
      }

      continue;
    }

    if (mode === 'done') {
      continue;
    }

    // If in unitTopics mode
    if (mode === 'unitTopics' && currentUnit) {
      // detect duration lines like "(10 hrs)" or "10 hrs"
      const hrsLine = line.match(hrsRegex);
      if (hrsLine && !currentUnit.duration) {
        currentUnit.duration = hrsLine[1] + ' hrs';
        continue;
      }

      // If line looks like a new section (e.g., "Course Code:"), push course
      if (line.match(courseCodeRegex)) {
        // push current unit and finalize course
        current.units.push(currentUnit);
        currentUnit = null;
        pushCourse();
        i--; // re-evaluate
        continue;
      }

      // Stop collecting topics if we hit a blank line followed by another section
      if (line === '') {
        // skip blank lines
        continue;
      }

      // Collect topics - split by semicolon or comma if needed
      const topicParts = line.split(/;|,|\.|\u2022/).map(t => t.trim()).filter(Boolean);
      if (topicParts.length) {
        // if unit name is empty and the first topic line looks like a title, use it as name
        if (!currentUnit.name && topicParts.length === 1 && topicParts[0].length > 3 && topicParts[0].length < 80) {
          currentUnit.name = topicParts[0];
        } else {
          currentUnit.topics.push(...topicParts);
        }
      }

      continue;
    }

    // Generic lines: sometimes courseName/semester appear late
    if (!current.courseName && line && line.length < 200) {
      // Heuristic: lines with more than 2 words could be the title
      if (!line.toLowerCase().includes('unit') && !line.toLowerCase().includes('outcome')) {
        current.courseName = line;
        continue;
      }
    }
  }

  // finalize last course
  if (current) {
    if (currentUnit) current.units.push(currentUnit);
    courses.push(current);
  }

  // Basic cleanup: ensure arrays are present and strings trimmed
  return courses.map(c => ({
    courseCode: (c.courseCode || '').trim(),
    courseName: (c.courseName || '').trim(),
    semester: (c.semester || '').trim(),

    courseType: (c.courseType || '').trim(),
    credits: (c.credits || '').trim(),
    teachingHours: (c.teachingHours || '').trim(),

    textBooks: c.textBooks || [],
    referenceBooks: c.referenceBooks || [],

    courseOutcomes: c.courseOutcomes || [],
    units: (c.units || []).map(u => ({
      unitNumber: (u.unitNumber || '').trim(),
      name: (u.name || '').trim(),
      duration: (u.duration || '').trim(),
      topics: (u.topics || []).map(t => t.trim()).filter(Boolean)
    })),
    // createdAt: c.createdAt || new Date()
  }));
}

module.exports = { parseSyllabusText };
