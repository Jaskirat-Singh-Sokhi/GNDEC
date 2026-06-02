import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import axios from 'axios'
import * as XLSX from "xlsx";
import {
  Printer,
  Target,
  Home,
  PlusCircle,
  BookOpen,
  Layout,
  Compass,
  Users,
  FileText,
  Rocket,
  ArrowRight,
  ClipboardList,
  ChevronDown,
  Menu,
  Book,
  FileCheck,
  HelpCircle,
  FileQuestion,
  PenTool,
  Award,
  BarChart3,
  Layers,
  X,
  Plus,
  Trash2,
  Calendar
} from "lucide-react";

const BlueHeader = ({ text }) => (
  <div className="bg-[#1e40af] text-white text-center py-2 px-8 mb-6 mx-auto w-fit shadow-md print:shadow-none">
    <h2 className="text-lg font-bold tracking-widest uppercase">{text}</h2>
  </div>
);

const MappingPage = ({
  isPrint,
  cos,
  courseInfo,
  mappingData,
  handleMappingChange,
  justifications,
  handleChange,
  isEditMode }) => {
  const pos = Array.from({ length: 12 }, (_, i) => `PO${i + 1}`);
  const psos_list = ["PSO1", "PSO2"];
  const allCols = [...pos, ...psos_list];

  const chunkSize = 8;

  const chunkArray = (array, size) => {
    const chunks = [];

    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }

    return chunks;
  };

  const justificationRows = cos.flatMap((co) => {
    const mappedPOs = pos
      .map((po) => ({
        key: po,
        level: mappingData[`${co.id}-${po}`],
        co,
      }))
      .filter((item) => item.level);

    const mappedPSOs = psos_list
      .map((pso) => ({
        key: pso,
        level: mappingData[`${co.id}-${pso}`],
        co,
      }))
      .filter((item) => item.level);

    return [...mappedPOs, ...mappedPSOs];
  });

  // const paginatedRows = chunkArray(justificationRows, chunkSize);
  const paginatedRows =
    justificationRows.length > 0
      ? chunkArray(justificationRows, chunkSize)
      : [[]];

  return (
    <>
      {paginatedRows.map((pageRows, pageIndex) => (
        <div
          key={pageIndex}
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""
            }`}
        >
          <div className="a4-inner p-[10mm] border-[1px] border-black flex flex-col h-full">

            {pageIndex === 0 && (
              <>
                <BlueHeader text="CO-PO & PSO MAPPING" />

                <div className="mb-4 grid grid-cols-2 gap-4 text-[12px] font-bold">
                  <div>Course: {courseInfo.courseName}</div>
                  <div className="text-right">
                    Code: {courseInfo.courseCode}
                  </div>
                </div>

                {/* FIRST TABLE */}
                <table className="w-full border-collapse border border-black text-[9px] mb-8">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1 w-10">CO#</th>
                      <th className="border border-black p-1 text-left">
                        Statements
                      </th>

                      {allCols.map((col) => (
                        <th
                          key={col}
                          className="border border-black p-0.5 w-6 text-center"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {cos.map((co) => (
                      <tr key={co.id}>
                        <td className="border border-black p-1 text-center font-bold">
                          {co.id}
                        </td>

                        <td className="border border-black p-1 leading-tight text-[10px]">
                          {co.statement}
                        </td>

                        {allCols.map((col) => {
                          const key = `${co.id}-${col}`;
                          const value = mappingData[key] || "";

                          const handleToggle = () => {
                            if (!isEditMode) return;

                            const nextValue =
                              value === ""
                                ? "1"
                                : value === "1"
                                  ? "2"
                                  : value === "2"
                                    ? "3"
                                    : "";

                            handleMappingChange(
                              co.id,
                              col,
                              nextValue
                            );
                          };

                          return (
                            <td
                              key={col}
                              className="border border-black p-0 text-center"
                            >
                              <button
                                onClick={handleToggle}
                                disabled={!isEditMode}
                                className={`w-full h-full py-2 font-bold ${isEditMode
                                  ? "hover:bg-blue-50 cursor-pointer"
                                  : "opacity-60 cursor-not-allowed"
                                  }`}
                              >
                                {value}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* JUSTIFICATION TABLE */}
            <h3 className="font-bold text-center mb-2 uppercase text-sm">
              Justification Table
            </h3>

            <table className="w-full border-collapse border border-black text-[10px]">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-black p-1 w-12">CO#</th>
                  <th className="border border-black p-1 w-16">
                    Mapped To
                  </th>
                  <th className="border border-black p-1 w-12">
                    Level
                  </th>
                  <th className="border border-black p-1 text-left">
                    Justification of mapping
                  </th>
                </tr>
              </thead>

              <tbody>
                {pageRows.map((mapping) => (
                  <tr key={`${mapping.co.id}-${mapping.key}`}>
                    <td className="border border-black p-1 text-center font-bold">
                      {mapping.co.id}
                    </td>

                    <td className="border border-black p-1 text-center">
                      {mapping.key}
                    </td>

                    <td className="border border-black p-1 text-center font-bold">
                      {mapping.level}
                    </td>

                    <td className="border border-black p-1">
                      <textarea
                        disabled={!isEditMode}
                        className={`w-full p-1 italic resize-none text-slate-600 min-h-[60px] ${isEditMode
                          ? "hover:bg-blue-50 cursor-pointer"
                          : "opacity-60 cursor-not-allowed"
                          }`}
                        placeholder={`Provide justification for ${mapping.key}...`}
                        value={
                          justifications?.[
                          `${mapping.co.id}-${mapping.key.toLowerCase()}`
                          ] ?? ""
                        }
                        onChange={(e) =>
                          handleChange(
                            mapping.co.id,
                            mapping.key.toLowerCase(),
                            e.target.value
                          )
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-auto text-[10px] pt-4 text-right">
              Page | {pageIndex + 1}
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

const App = () => {
  // Inject Tailwind via CDN for environments that don't have it configured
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
      // setCourses(res.data.courses)
      const normalizedCourses = res.data.courses.map(c => ({
        courseCode: c.courseCode || "",
        courseName: c.courseName || "",
        semester: c.semester || "",
        courseType: c.courseType || "",
        credits: c.credits || "",
        teachingHours: c.teachingHours || "",
        textBooks: c.textBooks || [],
        referenceBooks: c.referenceBooks || [],
        courseOutcomes: c.courseOutcomes || [],
        units: c.units || [],
        createdAt: c.createdAt || new Date()
      }));
      setCourses(normalizedCourses);
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  // --- CONFIGURATION ---
  const [activeTab, setActiveTab] = useState("setup");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- GLOBAL STATE ---
  const [courseInfo, setCourseInfo] = useState({
    institution: "GURU NANAK DEV ENGINEERING COLLEGE",
    location: "LUDHIANA-141006",
    department: "Department of Computer Science and Engineering",

    courseName: "",
    courseCode: "",
    semester: "",
    session: "",

    coordinator: "Dr. Amandeep Kaur Sohal",
    designation: "Assistant Professor (CSE)",

    // ADD THESE
    courseType: "",
    credits: "",
    teachingHours: "",

    textBooks: [],
    referenceBooks: [],
    courseOutcomes: [],
    units: []
  });

  const COURSE_LIST = courses.map(course => ({
    name: course.courseName,
    code: course.courseCode,
    semester: course.semester,
    courseType: course.courseType,
    credits: course.credits,
    teachingHours: course.teachingHours,
    textBooks: course.textBooks,
    referenceBooks: course.referenceBooks,
    courseOutcomes: course.courseOutcomes,
    units: course.units
  }));

  const handleNameChange = (name) => {
    const match = COURSE_LIST.find(c => c.name === name);

    if (match) {
      setCourseInfo(prev => ({
        ...prev,
        courseName: match.name || "",
        courseCode: match.code || "",
        semester: match.semester || "",

        // ADD THESE
        courseType: match.courseType || "",
        credits: match.credits || "",
        teachingHours: match.teachingHours || "",
        textBooks: match.textBooks || [],
        referenceBooks: match.referenceBooks || [],
        courseOutcomes: match.courseOutcomes || [],
        units: match.units || []
      }));

      setCos(
        (match.courseOutcomes || []).map((outcome, index) => ({
          id: `CO${index + 1}`,
          statement: outcome
        }))
      );

      setSyllabus(match.units || []);
    }
  };

  const handleCodeChange = (code) => {
    const match = COURSE_LIST.find(c => c.code === code);

    if (match) {
      setCourseInfo(prev => ({
        ...prev,
        courseName: match.name || "",
        courseCode: match.code || "",
        semester: match.semester || "",

        // ADD THESE
        courseType: match.courseType || "",
        credits: match.credits || "",
        teachingHours: match.teachingHours || "",
        textBooks: match.textBooks || [],
        referenceBooks: match.referenceBooks || [],
        courseOutcomes: match.courseOutcomes || [],
        units: match.units || []
      }));

      setCos(
        (match.courseOutcomes || []).map((outcome, index) => ({
          id: `CO${index + 1}`,
          statement: outcome
        }))
      );

      setSyllabus(match.units || []);
    }
  };

  const getCurrentSession = () => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();

    // December → May
    if (month === 11 || month <= 4) {
      const semYear = year + (month === 11 ? 1 : 0);
      return `January ${semYear} - June ${semYear}`;
    }

    // June → November
    return `July ${year} - December ${year}`;
  };

  useEffect(() => {
    setCourseInfo((prev) => ({
      ...prev,
      session: getCurrentSession(),
    }));
  }, []);

  const [isEditMode, setIsEditMode] = useState(false);

  //________________________________________________________________________________________________________________________________
  useEffect(() => {
    if (!courseInfo?.units?.length) return;

    const generatedRows = (courseInfo?.units || []).map(
      // const generatedRows = courseInfo.units.map(
      (unit, index) => ({
        id: crypto.randomUUID(),

        periodNo:
          unit.duration ||
          `${index * 6 + 1}-${index * 6 + 6}`,

        topic: unit.name || "",

        details:
          unit.topics?.map((topic) => ({
            id: crypto.randomUUID(),
            value: topic,
          })) || [],

        references:
          courseInfo.textBooks?.length
            ? [
              {
                id: crypto.randomUUID(),
                value: courseInfo.textBooks[0],
              },
            ]
            : [],

        additionalStudies:
          courseInfo.referenceBooks?.length
            ? [
              {
                id: crypto.randomUUID(),
                value: courseInfo.referenceBooks[0],
              },
            ]
            : [],

        date: "",
      })
    );

    setCoursePlanRows(generatedRows);

    setCoursePlanTotalPeriods(
      `Theory - ${courseInfo.units.reduce(
        (acc, unit) =>
          acc + (parseInt(unit.duration) || 0),
        0
      )
      }`
    );
  }, [courseInfo]);

  // useLayoutEffect(() => {
  //   if (!isEditMode) {
  //     setRefreshPagination(prev => prev + 1);
  //   }
  // }, [isEditMode, coursePlanRows]);
  useLayoutEffect(() => {
    if (!isEditMode) setRefreshPagination(prev => prev + 1);
  }, [isEditMode]); // remove coursePlanRows dependency
  //________________________________________________________________________________________________________________________________

  const [justifications, setJustifications] = useState({});

  const handleChange = (id, type, value) => {
    setJustifications(prev => ({
      ...prev,
      [`${id}-${type}`]: value
    }));
  };


  // Handle Excel insertion for student list
  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if the XLSX library is actually available in the browser
    if (typeof window.XLSX === 'undefined') {
      alert("Excel library is still loading. Please wait a second and try again.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = window.XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = window.XLSX.utils.sheet_to_json(ws);

        const newStudents = data.map(row => ({
          univRoll: String(row["Univ Roll No"] || row["Roll No"] || ""),
          collegeRoll: String(row["College Roll No"] || ""),
          name: String(row["Student Name"] || row["Name"] || "")
        })).filter(s => s.name.trim() !== "" || s.univRoll.trim() !== "");

        setStudents(prev => [...prev, ...newStudents]);
      } catch (err) {
        console.error("Selection Error:", err);
      }
    };
    reader.readAsBinaryString(file);
  };

  // 1. Define the state
  const [timetableImage, setTimetableImage] = useState(null);


  const [students, setStudents] = useState([
    {
      univRoll: "1805166",
      collegeRoll: "1815111",
      name: "Dashveen Kaur Thukral",
    },
    { univRoll: "", collegeRoll: "", name: "" },
    { univRoll: "", collegeRoll: "", name: "" },
  ]);

  const [syllabus, setSyllabus] = useState([]);

  const [cos, setCos] = useState([]);

  const [peos, setPeos] = useState([
    {
      id: 1,
      text: "To groom the graduates of the Computer Science and Engineering program for logical and practical approach to problem solving and function effectively as a skilled computer engineers...",
    },
    {
      id: 2,
      text: "To enable the graduates of the Computer Science and Engineering program to work in multicultural and multidisciplinary teams...",
    },
    {
      id: 3,
      text: "To enable the graduates of Computer Science and Engineering in applying basic principles and practices of computing...",
    },
  ]);

  const [psos, setPsos] = useState([
    {
      id: 1,
      text: "Graduate will be able to apply theoretical and practical knowledge of computer science for developing software solutions to the real time problems.",
    },
    {
      id: 2,
      text: "Graduate will be able to apply and demonstrate the acquired knowledge of emerging trends and contemporary technologies in the field of computer science and engineering.",
    },
  ]);

  const [mappingData, setMappingData] = useState({});

  const tableOfContentsItems = [
    { sNo: 1, title: "Vision and Mission", id: "vision", icon: Target },
    { sNo: 2, title: "PEO", id: "peo", icon: Award },
    { sNo: 3, title: "PO & PSO", id: "po", icon: BookOpen },
    { sNo: 4, title: "Time Table", id: "schedule", icon: ClipboardList },
    { sNo: 5, title: "Student List", id: "students", icon: Users },
    { sNo: 6, title: "Syllabus", id: "syllabus", icon: Book },
    { sNo: 7, title: "Course Outcomes", id: "co", icon: FileText },
    { sNo: 8, title: "Mapping & Justification", id: "mapping", icon: Layers },
    { sNo: 9, id: "course_plan", title: "Course Plan", icon: Calendar },
    { sNo: 10, title: "Course Delivery", id: "course-delivery", icon: Rocket },
    { sNo: 11, title: "CIA Scheme", id: "cia", icon: BarChart3 },
    { sNo: 12, title: "MSE Papers", id: "mse-papers", icon: FileQuestion },
    { sNo: 13, title: "MSE Key", id: "mse-key", icon: HelpCircle },
    { sNo: 14, title: "MSE Samples", id: "mse-samples", icon: FileText },
    { sNo: 15, title: "Student Tracking", id: "student-tracking", icon: Users },
    { sNo: 16, title: "Assignments", id: "assignments", icon: PenTool },
    { sNo: 17, title: "Sample Assignments", id: "assignment-samples", icon: FileText },
    { sNo: 18, title: "Internal Marks", id: "internal-marks", icon: BarChart3 },
    { sNo: 19, title: "ESE Paper", id: "ese-paper", icon: FileQuestion },
    { sNo: 20, title: "ESE Marks", id: "ese-marks", icon: BarChart3 },
    { sNo: 21, title: "Feedback", id: "feedback", icon: HelpCircle },
    { sNo: 22, title: "Attainment Process", id: "attainment-proc", icon: Rocket },
    { sNo: 23, title: "CO Attainment Doc", id: "co-attainment", icon: FileCheck },
    { sNo: 24, title: "Teaching Material", id: "teaching-material", icon: Book },
    { sNo: 25, title: "Question Bank", id: "question-bank", icon: FileQuestion },
    { sNo: 26, title: "Previous ESE Papers", id: "ese-prev", icon: FileQuestion },
  ];

  // --- HANDLERS ---
  const handleInfoChange = (field, value) =>
    setCourseInfo((prev) => ({ ...prev, [field]: value }));

  const addStudent = () =>
    setStudents([...students, { univRoll: "", collegeRoll: "", name: "" }]);
  const removeStudent = (index) =>
    setStudents(students.filter((_, i) => i !== index));
  const updateStudent = (idx, field, value) => {
    const updated = [...students];
    updated[idx][field] = value;
    setStudents(updated);
  };

  const addCO = () => {
    const nextId = `CO${cos.length + 1}`;
    setCos([...cos, { id: nextId, statement: "" }]);
  };
  const removeCO = (index) => setCos(cos.filter((_, i) => i !== index));
  const updateCO = (idx, value) => {
    const updated = [...cos];
    updated[idx].statement = value;
    setCos(updated);
  };

  const handleMappingChange = (coId, poKey, val) => {
    setMappingData((prev) => ({ ...prev, [`${coId}-${poKey}`]: val }));
  };

  const WorkspaceBlock = ({ placeholder }) => (
    <div className="flex-1 border-2 border-dashed border-slate-200 rounded-lg p-8 relative min-h-[400px]">
      <textarea
        className="w-full h-full bg-transparent outline-none resize-none text-center font-bold text-slate-800 placeholder:text-slate-200 text-lg"
        placeholder={placeholder}
      />
    </div>
  );

  const WorkspacePage = ({ id, title, isPrint }) => (
    <div className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}>
      <div className="a4-inner p-[15mm] border-[1px] border-black flex flex-col h-full">
        <BlueHeader text={title} />
        <WorkspaceBlock placeholder={`Paste content for ${title} here...`} />
        <div className="mt-4 text-[10px] italic border-t pt-2 flex justify-between">
          <span>
            {courseInfo.courseName} ({courseInfo.courseCode})
          </span>
          <span>Page | </span>
        </div>
      </div>
    </div>
  );
  //______________________________________________________________________________________________________________________________
  const [coursePlanDepartment, setCoursePlanDepartment] = useState("CSE");

  const [coursePlanYear, setCoursePlanYear] = useState("2021");

  const [coursePlanTotalPeriods, setCoursePlanTotalPeriods] = useState("Theory - 36");

  const [coursePlanRows, setCoursePlanRows] = useState([]);

  const [referenceInput, setReferenceInput] = useState({});

  const [selectedBook, setSelectedBook] = useState({});

  const [additionalInput, setAdditionalInput] = useState({});

  const [selectedAdditionalBook, setSelectedAdditionalBook] = useState({});

  const [detailInput, setDetailInput] = useState({});

  const [selectedDetail, setSelectedDetail] = useState({});

  const [refreshPagination, setRefreshPagination] = useState(0);

  const rowRefs = useRef({});

  // const rowHeight = getRowHeight(row.id);

  const handleCoursePlanAddRow = () => {
    const newId =
      coursePlanRows.length > 0
        ? (
          Math.max(
            ...coursePlanRows.map((r) => parseInt(r.id))
          ) + 1
        ).toString()
        : "1";

    setCoursePlanRows([
      ...coursePlanRows,
      {
        id: crypto.randomUUID(),
        periodNo: "",
        topic: "",
        date: "",
        forcePageBreak: false,

        details: [
          {
            id: crypto.randomUUID(),
            value: ""
          }
        ],

        references: [
          {
            id: crypto.randomUUID(),
            value: ""
          }
        ],

        additionalStudies: [
          {
            id: crypto.randomUUID(),
            value: ""
          }
        ]
      }
    ]);
  };

  const handleCoursePlanRemoveRow = (id) => {
    setCoursePlanRows(
      coursePlanRows.filter((row) => row.id !== id)
    );
  };

  const togglePageBreak = (rowId) => {
    setCoursePlanRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
            ...row,
            forcePageBreak:
              !row.forcePageBreak,
          }
          : row
      )
    );
  };

  const EditableBlockSection = ({
    rowId,
    field,
    blocks = [],
    dropdownOptions = [],
    isEditMode,
    addBlock,
    updateBlock,
    removeBlock,
  }) => {

    const [customValue, setCustomValue] =
      useState("");

    return (
      <div className="space-y-2">

        {/* INLINE BLOCKS */}
        <div className="flex flex-wrap gap-1">

          {blocks.map((block) => (
            <div
              key={block.id}
              className={`
                ${isEditMode ? "relative pr-4" : ""}
                inline-flex
                items-start
                rounded
                border
                border-slate-300
                bg-slate-50
                px-1.5
                py-0.5
                max-w-full
              `}
            >

              {isEditMode ? (
                <>
                  <div
                    className={`
                      text-[9px]
                      leading-tight
                      break-words
                      ${isEditMode ? "pr-3" : ""}
                    `}
                  >
                    {block.value}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeBlock(
                        rowId,
                        field,
                        block.id
                      )
                    }
                    className="
                      absolute
                      top-0
                      right-0
                      w-3
                      h-3
                      flex
                      items-center
                      justify-center
                      text-red-500
                      hover:text-red-700
                    "
                  >
                    <X size={10} />
                  </button>
                </>
              ) : (
                <div
                  className="
                    text-[9px]
                    whitespace-normal
                    break-words
                  "
                >
                  {block.value}
                </div>
              )}

            </div>

          ))}

        </div>

        {isEditMode && (

          <div className="space-y-1">

            {/* CUSTOM ENTRY */}

            <div className="flex gap-1">

              <input
                value={customValue}
                onChange={(e) =>
                  setCustomValue(
                    e.target.value
                  )
                }
                placeholder="Add topic"
                className="
                  flex-1
                  text-[9px]
                  border
                  rounded
                  px-2
                  py-1
                "
              />

              <button
                onClick={() => {

                  if (!customValue.trim())
                    return;

                  addBlock(
                    rowId,
                    field,
                    customValue.trim()
                  );

                  setCustomValue("");
                }}
                className="
                  px-2
                  bg-blue-600
                  text-white
                  rounded
                  text-[9px]
                "
              >
                Add
              </button>

            </div>

            {/* UNIT TOPICS */}

            {dropdownOptions.length > 0 && (

              <select
                defaultValue=""
                className="
                  w-full
                  border
                  rounded
                  text-[9px]
                  p-1
                "
                onChange={(e) => {

                  if (!e.target.value)
                    return;

                  addBlock(
                    rowId,
                    field,
                    e.target.value
                  );

                  e.target.value = "";
                }}
              >
                <option value="">
                  Add from unit topics
                </option>

                {dropdownOptions.map(
                  (topic, index) => (
                    <option
                      key={index}
                      value={topic}
                    >
                      {topic}
                    </option>
                  )
                )}
              </select>

            )}

          </div>

        )}

      </div>
    );
  };

  const handleCoursePlanRowChange = (
    id,
    field,
    value
  ) => {
    setCoursePlanRows((prev) =>
      prev.map((row) => {

        if (row.id !== id) return row;

        const updatedRow = {
          ...row,
          [field]: value,
        };

        if (field === "topic") {
          const selectedUnit =
            courseInfo?.units?.find(
              (u) => u.name === value
            );

          updatedRow.details =
            selectedUnit?.topics?.map(
              (topic) => ({
                id: crypto.randomUUID(),
                value: topic,
              })
            ) || [];

          updatedRow.references =
            courseInfo.textBooks?.length
              ? [
                {
                  id: crypto.randomUUID(),
                  value: courseInfo.textBooks[0],
                },
              ]
              : [];

          updatedRow.additionalStudies =
            courseInfo.referenceBooks?.length
              ? [
                {
                  id: crypto.randomUUID(),
                  value: courseInfo.referenceBooks[0],
                },
              ]
              : [];
        }

        return updatedRow;
      })
    );
  };

  const handleAddDetail = (rowId) => {
    const customText = detailInput[rowId]?.trim();

    const selectedText = selectedDetail[rowId];

    const valueToAdd = customText || selectedText;

    if (!valueToAdd) return;

    setCoursePlanRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const exists = row.details.includes(
            valueToAdd
          );

          if (exists) return row;

          return {
            ...row,
            details: [
              ...row.details,
              valueToAdd,
            ],
          };
        }

        return row;
      })
    );

    setDetailInput((prev) => ({
      ...prev,
      [rowId]: "",
    }));
  };

  const handleRemoveDetail = (
    rowId,
    detail
  ) => {
    setCoursePlanRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          return {
            ...row,
            details: row.details.filter(
              (d) => d !== detail
            ),
          };
        }

        return row;
      })
    );
  };

  const createBlock = () => ({
    id: crypto.randomUUID(),
    value: "",
  });

  const addBlock = (
    rowId,
    field,
    value = ""
  ) => {

    const newBlock = {
      id: crypto.randomUUID(),
      value,
    };

    setCoursePlanRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
            ...row,
            [field]: [
              ...(row[field] || []),
              newBlock,
            ],
          }
          : row
      )
    );
  };

  const updateBlock = (rowId, field, blockId, value) => {
    setCoursePlanRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
            ...row,
            [field]: row[field].map((block) =>
              block.id === blockId
                ? { ...block, value }
                : block
            ),
          }
          : row
      )
    );
  };

  const removeBlock = (rowId, field, blockId) => {
    setCoursePlanRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
            ...row,
            [field]: row[field].filter(
              (block) => block.id !== blockId
            ),
          }
          : row
      )
    );
  };

  const handleAddReference = (rowId) => {
    const customText = referenceInput[rowId]?.trim();
    const selectedText = selectedBook[rowId];

    const valueToAdd = customText || selectedText;

    if (!valueToAdd) return;

    setCoursePlanRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const exists = row.references.includes(valueToAdd);

          if (exists) return row;

          return {
            ...row,
            references: [...row.references, valueToAdd],
          };
        }

        return row;
      })
    );

    setReferenceInput((prev) => ({
      ...prev,
      [rowId]: "",
    }));
  };

  const handleRemoveReference = (rowId, ref) => {
    setCoursePlanRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          return {
            ...row,
            references: row.references.filter(
              (r) => r !== ref
            ),
          };
        }

        return row;
      })
    );
  };

  const handleAddAdditionalStudy = (rowId) => {
    const customText =
      additionalInput[rowId]?.trim();

    const selectedText =
      selectedAdditionalBook[rowId];

    const valueToAdd =
      customText || selectedText;

    if (!valueToAdd) return;

    setCoursePlanRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const exists =
            row.additionalStudies.includes(
              valueToAdd
            );

          if (exists) return row;

          return {
            ...row,
            additionalStudies: [
              ...row.additionalStudies,
              valueToAdd,
            ],
          };
        }

        return row;
      })
    );

    setAdditionalInput((prev) => ({
      ...prev,
      [rowId]: "",
    }));
  };

  const handleRemoveAdditionalStudy = (
    rowId,
    value
  ) => {
    setCoursePlanRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          return {
            ...row,
            additionalStudies:
              row.additionalStudies.filter(
                (item) => item !== value
              ),
          };
        }

        return row;
      })
    );
  };

  const rowsPerPage = 10;

  const A4Page = ({ isPrint, children }) => {
    return (
      <div className={`a4-page ${!isPrint ? "shadow-2xl mb-10" : ""}`}>
        <div className="a4-inner">
          {children}
        </div>
      </div>
    );
  };

  const COURSE_PLAN_FIRST_PAGE_ROWS = 8;
  const COURSE_PLAN_OTHER_PAGE_ROWS = 10;

  const PAGE_HEIGHT = 1122;

  const HEADER_HEIGHT = 180;

  const TABLE_HEADER_HEIGHT = 35;

  const AVAILABLE_HEIGHT =
    PAGE_HEIGHT -
    HEADER_HEIGHT -
    TABLE_HEADER_HEIGHT;

  // const getRowHeight = (rowId) => {
  //   return (
  //     rowRefs.current[rowId]
  //       ?.getBoundingClientRect()
  //       ?.height || 35
  //   );
  // };
  const getRowHeight = (rowId) => {
    const el = rowRefs.current[rowId];
    if (!el) return 35; // fallback
    const height = el.getBoundingClientRect()?.height;
    return height || 35;
  };



  // const generateCoursePlanPages = () => {

  //   if (!coursePlanRows.length)
  //     return [];

  //   const pages = [];

  //   let currentRows = [];

  //   let currentHeight = 0;

  //   coursePlanRows.forEach((row) => {

  //     const rowHeight =
  //       getRowHeight(row.id);

  //     const shouldBreak =
  //       row.forcePageBreak ||
  //       currentHeight + rowHeight >
  //       AVAILABLE_HEIGHT;

  //     if (
  //       shouldBreak &&
  //       currentRows.length
  //     ) {

  //       pages.push({
  //         rows: currentRows,
  //       });

  //       currentRows = [];

  //       currentHeight = 0;
  //     }

  //     currentRows.push(row);

  //     currentHeight += rowHeight;
  //   });

  //   if (currentRows.length) {

  //     pages.push({
  //       rows: currentRows,
  //     });
  //   }

  //   return pages;
  // };

  const generateCoursePlanPages = () => {
    if (!coursePlanRows.length) return [];

    if (isEditMode) {
      // EDIT MODE = all rows in one page
      return [{ rows: coursePlanRows }];
    }

    const pages = [];
    let currentRows = [];
    let currentHeight = 0;

    coursePlanRows.forEach((row) => {
      const rowHeight = getRowHeight(row.id);
      const shouldBreak = row.forcePageBreak || currentHeight + rowHeight > AVAILABLE_HEIGHT;

      if (shouldBreak && currentRows.length) {
        pages.push({ rows: currentRows });
        currentRows = [];
        currentHeight = 0;
      }

      currentRows.push(row);
      currentHeight += rowHeight;
    });

    if (currentRows.length) pages.push({ rows: currentRows });
    return pages;
  };

  // const renderCoursePlanTable = (
  //   rows,
  //   startIndex = 0
  // ) => (
  //   <table className="course-plan-table w-full border-collapse border border-black text-[10px]">

  //     <thead>
  //       <tr className="bg-slate-100 text-center font-bold">
  //         <th className="border border-black p-1 w-[4%]">
  //           Sr.
  //         </th>

  //         <th className="border border-black p-1 w-[7%]">
  //           Period
  //         </th>

  //         <th className="border border-black p-1 w-[14%]">
  //           Topic
  //         </th>

  //         <th className="border border-black p-1 w-[27%]">
  //           Details
  //         </th>

  //         <th className="border border-black p-1 w-[10%]">
  //           Date
  //         </th>

  //         <th className="border border-black p-1 w-[20%]">
  //           Instruction Reference
  //         </th>

  //         <th className="border border-black p-1 w-[14%]">
  //           Additional Study
  //         </th>

  //         {isEditMode && (
  //           <th className="border border-black p-1 w-[4%] print:hidden">
  //             Action
  //           </th>
  //         )}
  //       </tr>
  //     </thead>

  //     <tbody>
  //       {rows.map((row, idx) => {

  //         const matchedUnit =
  //           courseInfo?.units?.find(
  //             (u) => u.name === row.topic
  //           );

  //         return (
  //           // <tr
  //           //   key={row.id}
  //           //   className="course-plan-row align-top"
  //           // >
  //           <tr
  //             key={row.id}
  //             ref={(el) => {
  //               if (el) {
  //                 rowRefs.current[row.id] = el;
  //               }
  //             }}
  //             className="course-plan-row align-top"
  //           >

  //             {/* SR */}
  //             {/* <td className="border border-black text-center p-1">
  //               {idx + 1}
  //             </td> */}
  //             <td className="border border-black text-center p-1">
  //               {startIndex + idx + 1}
  //             </td>

  //             {/* PERIOD */}
  //             <td className="border border-black p-1">
  //               {!isEditMode ? (
  //                 <div className="text-center text-[10px]">
  //                   {row.periodNo || "-"}
  //                 </div>
  //               ) : (
  //                 <select
  //                   value={row.periodNo}
  //                   onChange={(e) =>
  //                     handleCoursePlanRowChange(
  //                       row.id,
  //                       "periodNo",
  //                       e.target.value
  //                     )
  //                   }
  //                   className="w-full text-center text-[10px] border px-1 py-1 rounded outline-none"
  //                 >
  //                   <option value="">
  //                     Select
  //                   </option>

  //                   {Array.from({ length: 20 }, (_, i) => (
  //                     <option
  //                       key={i}
  //                       value={`${i + 1} hrs`}
  //                     >
  //                       {i + 1} hrs
  //                     </option>
  //                   ))}
  //                 </select>
  //               )}
  //             </td>
  const renderCoursePlanTable = (rows, startIndex = 0) => (
    <table className="course-plan-table w-full border-collapse border border-black text-[10px]">
      <thead>
        <tr className="bg-slate-100 text-center font-bold">
          <th className="border border-black p-1 w-[4%]">Sr.</th>
          <th className="border border-black p-1 w-[7%]">Period</th>
          <th className="border border-black p-1 w-[14%]">Topic</th>
          <th className="border border-black p-1 w-[27%]">Details</th>
          <th className="border border-black p-1 w-[10%]">Date</th>
          <th className="border border-black p-1 w-[20%]">Instruction Reference</th>
          <th className="border border-black p-1 w-[14%]">Additional Study</th>
          {isEditMode && <th className="border border-black p-1 w-[4%] print:hidden">Action</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, idx) => {
          const matchedUnit = courseInfo?.units?.find(
            (u) => u.name === row.topic
          );

          return (
            <tr
              key={row.id}
              ref={(el) => {
                if (el) rowRefs.current[row.id] = el;
              }}
              className="course-plan-row align-top"
            >
              {/* SR */}
              <td className="border border-black text-center p-1">
                {startIndex + idx + 1}
              </td>

              {/* PERIOD */}
              <td className="border border-black p-1">
                {!isEditMode ? (
                  <div className="text-center text-[10px]">
                    {row.periodNo || "-"}
                  </div>
                ) : (
                  <select
                    value={row.periodNo}
                    onChange={(e) =>
                      handleCoursePlanRowChange(row.id, "periodNo", e.target.value)
                    }
                    className="w-full text-center text-[10px] border px-1 py-1 rounded outline-none"
                  >
                    <option value="">Select</option>
                    {Array.from({ length: 20 }, (_, i) => (
                      <option key={i} value={`${i + 1} hrs`}>
                        {i + 1} hrs
                      </option>
                    ))}
                  </select>
                )}
              </td>

              {/* TOPIC */}
              <td className="border border-black p-1">
                {!isEditMode ? (
                  <div className="whitespace-pre-wrap break-words">
                    {row.topic || "-"}
                  </div>
                ) : (
                  <select
                    value={row.topic}
                    onChange={(e) =>
                      handleCoursePlanRowChange(row.id, "topic", e.target.value)
                    }
                    className="w-full text-[10px] border px-1 py-1 rounded outline-none"
                  >
                    <option value="">Select Unit</option>

                    {(courseInfo?.units || []).map((unit, i) => (
                      <option key={i} value={unit.name}>
                        {unit.unitNumber}: {unit.name}
                      </option>
                    ))}
                  </select>
                )}
              </td>

              {/* DETAILS */}
              <td className="border border-black p-1">
                <EditableBlockSection
                  title="Details"
                  blocks={row.details || []}
                  rowId={row.id}
                  field="details"
                  isEditMode={isEditMode}
                  addBlock={addBlock}
                  updateBlock={updateBlock}
                  removeBlock={removeBlock}
                  dropdownOptions={matchedUnit?.topics || []}
                />
              </td>

              {/* DATE */}
              <td className="border border-black p-1">
                <input
                  type="date"
                  value={row.date}
                  onChange={(e) =>
                    handleCoursePlanRowChange(row.id, "date", e.target.value)
                  }
                  disabled={!isEditMode}
                  className="w-full outline-none bg-transparent text-[9px]"
                />
              </td>

              {/* REFERENCES */}
              <td className="border border-black p-1">
                <EditableBlockSection
                  title="References"
                  blocks={row.references || []}
                  rowId={row.id}
                  field="references"
                  isEditMode={isEditMode}
                  addBlock={addBlock}
                  updateBlock={updateBlock}
                  removeBlock={removeBlock}
                  dropdownOptions={matchedUnit?.topics || []}
                />
              </td>

              {/* ADDITIONAL */}
              <td className="border border-black p-1">
                <EditableBlockSection
                  title="Additional Studies"
                  blocks={row.additionalStudies || []}
                  rowId={row.id}
                  field="additionalStudies"
                  isEditMode={isEditMode}
                  addBlock={addBlock}
                  updateBlock={updateBlock}
                  removeBlock={removeBlock}
                  dropdownOptions={matchedUnit?.topics || []}
                />
              </td>

              {/* DELETE */}
              {isEditMode && (
                <td className="border border-black text-center print:hidden">
                  <button
                    onClick={() => handleCoursePlanRemoveRow(row.id)}
                    className="text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => togglePageBreak(row.id)}
                    className={`text-[8px] px-1 rounded ${row.forcePageBreak
                        ? "bg-red-500 text-white"
                        : "bg-slate-200"
                      }`}
                  >
                    PB
                  </button>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>

    </table>);

  //______________________________________________________________________________________________________________________________

  const renderActivePage = (isPrint = false) => {
    const studentRowHeight = students.length > 25 ? "h-6" : "h-8";
    const studentFontSize = students.length > 25 ? "text-[10px]" : "text-xs";

    const pages = {
      setup: null,
      front: (
        <div
          key="front"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}
        >
          <div className="a4-inner p-[20mm] border-[1px] border-black flex flex-col items-center h-full text-center">
            <div className="flex-1 flex flex-col justify-between py-10 w-full">
              <div>
                <h1 className="text-5xl font-bold mb-4 uppercase">
                  Course File
                </h1>
                <p className="text-2xl italic mt-[50px]">of</p>
              </div>

              <div className="space-y-8">
                <div className="text-4xl font-bold underline underline-offset-[8px] uppercase">
                  {courseInfo.courseName}
                </div>
                <div className="text-2xl font-bold">
                  (Subject Code: {courseInfo.courseCode})
                </div>
              </div>

              <div className="text-2xl">
                Session: <span className="font-bold">{courseInfo.session}</span>
                <br />
                Semester:{" "}
                <span className="font-bold">{courseInfo.semester}</span>
                <sup>th</sup>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold underline uppercase">
                  Course Coordinator
                </h2>
                <div className="text-2xl font-bold uppercase">
                  {courseInfo.coordinator}
                </div>
                <div className="text-xl italic font-semibold">
                  {courseInfo.designation}
                </div>
              </div>

              <div className="uppercase font-bold text-lg leading-tight">
                {courseInfo.department}
                <br />
                {courseInfo.institution}
                <br />
                {courseInfo.location}
              </div>
            </div>
          </div>
        </div>
      ),
      index: (
        <div
          key="index"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}
        >
          <div className="a4-inner p-[20mm] border-[1px] border-black h-full">
            <h2 className="text-4xl font-bold text-center mb-10">
              Table of Contents
            </h2>
            <table className="w-full border-collapse border border-black text-[13px]">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-black p-2 w-16">S. No.</th>
                  <th className="border border-black p-2 text-left">Content</th>
                  <th className="border border-black p-2 w-24">Page No.</th>
                </tr>
              </thead>
              <tbody>
                {tableOfContentsItems.map((item) => (
                  <tr key={item.sNo} className="h-8">
                    <td className="border border-black text-center">
                      {item.sNo}.
                    </td>
                    <td className="border border-black px-4">{item.title}</td>
                    <td className="border border-black"></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ),
      vision: (
        <div
          key="vision"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}
        >
          <div className="a4-inner p-[20mm] border-[1px] border-black h-full">
            <h2 className="text-lg font-bold text-center mb-10 uppercase border-b pb-4">
              {courseInfo.department}
            </h2>
            <BlueHeader text="VISION AND MISSION OF THE DEPARTMENT" />
            <div className="mt-10 space-y-12">
              <div>
                <h3 className="text-xl font-bold underline mb-4 text-blue-900 uppercase text-left">
                  Vision
                </h3>
                <p className="text-lg leading-relaxed text-left">
                  To generate competent professionals to become part of the industry and research organizations at the national and international levels.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold underline mb-4 text-blue-900 uppercase text-left">
                  Mission
                </h3>
                <ul className="list-lower-alpha space-y-4 text-lg ml-8 text-left">
                  <li>
                    Providing a strong theoretical and practical background across the computer science discipline with an emphasis on software development.
                  </li>
                  <li>
                    Imparting the skills necessary to continue education to grow professional.
                  </li>
                  <li>
                    Empowering the youth in rural communities with computer education.
                  </li>
                  <li>
                    Inculcating professional behavior, strong ethical values, innovative research capabilities and leadership abilities.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      ),
      peo: (
        <div
          key="peo"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}
        >
          <div className="a4-inner p-[20mm] border-[1px] border-black h-full">
            <h2 className="text-lg font-bold text-center mb-10 uppercase border-b pb-4">
              {courseInfo.department}
            </h2>
            <BlueHeader text="PROGRAM EDUCATIONAL OBJECTIVES (PEO)" />
            <div className="mt-10 space-y-8">
              {peos.map((peo, i) => (
                <div key={i} className="flex gap-4 items-start text-left">
                  <span className="font-bold text-lg">{i + 1}.</span>
                  <p className="text-lg leading-relaxed text-justify">
                    {peo.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
      po: (
        <div
          key="po"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}
        >
          <div className="a4-inner p-[15mm] border-[1px] border-black h-full ">
            <BlueHeader text="Program Outcomes (PO) & PSO" />
            <div className="space-y-3 text-[12px]">
              {[
                "Engineering knowledge: Apply the knowledge of mathematics, science, engineering fundamentals, and an engineering specialization to the solution of complex engineering problems.",
                "Problem analysis: Identify, formulate, review research literature, and analyze complex engineering problems reaching substantiated conclusions using first principles of mathematics, natural sciences, and engineering sciences.",
                "Design/development of solutions: Design solutions for complex engineering problems and design system components or processes that meet the specified needs with appropriate consideration for the public health and safety, and the cultural, societal, and environmental considerations.",
                "Conduct investigations of complex problems: Use research-based knowledge and research methods including design of experiments, analysis and interpretation of data, and synthesis of the information to provide valid conclusions.",
                "Modern tool usage: Create, select, and apply appropriate techniques, resources, and modern engineering and IT tools including prediction and modeling to complex engineering activities with an understanding of the limitations.",
                "The engineer and society: Apply reasoning informed by the contextual knowledge to assess societal, health, safety, legal and cultural issues and the consequent responsibilities relevant to the professional engineering practice.",
                "Environment and sustainability: Understand the impact of the professional engineering solutions in societal and environmental contexts, and demonstrate the knowledge of, and need for sustainable development.",
                "Ethics: Apply ethical principles and commit to professional ethics and responsibilities and norms of the engineering practice.",
                "Individual and team work: Function effectively as an individual, and as a member or leader in diverse teams, and in multidisciplinary settings.",
                "Communication: Communicate effectively on complex engineering activities with the engineering community and with society at large, such as, being able to comprehend and write effective reports and design documentation, make effective presentations, and give and receive clear instructions.",
                "Project management and finance: Demonstrate knowledge and understanding of the engineering and management principles and apply these to one’s own work, as a member and leader in a team, to manage projects and in multidisciplinary environments.",
                "Life-long learning: Recognize the need for, and have the preparation and ability to engage in independent and life-long learning in the broadest context of technological change.",
              ].map((text, i) => (
                <div key={i} className="flex gap-2 text-justify">
                  <span className="font-bold min-w-[35px]">PO{i + 1}:</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-black">
              <h3 className="text-center font-bold text-lg mb-4">
                Program Specific Outcomes (PSO)
              </h3>
              <div className="space-y-4 px-6 text-sm">
                {psos.map((pso, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <span className="font-bold">PSO{i + 1}:</span>
                    <p className="leading-snug text-justify">{pso.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
      schedule: (
        <div
          key="schedule"
          className={`a4-page font-tnr relative ${!isPrint ? "shadow-2xl mb-10" : ""}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (ev) => setTimetableImage(ev.target.result);
              reader.readAsDataURL(file);
            }
          }}
        >
          {/* Setting h-full and overflow-hidden on the inner container ensures no page spill */}
          <div className="a4-inner p-[15mm] border-[1px] border-black flex flex-col h-[297mm] max-h-full overflow-hidden relative">
            <BlueHeader text="TIME TABLE" />

            {/* "print:hidden" is the safest way to ensure this stays out of the PDF */}
            {!isPrint && (
              <div className="absolute top-[18mm] right-[18mm] z-20 print:hidden">
                <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded shadow-sm text-xs cursor-pointer flex items-center gap-1 transition-all">
                  {timetableImage ? "Change Image" : "Upload Image"}
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => setTimetableImage(ev.target.result);
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>
            )}

            {/* Main Image Container: uses flex-grow and overflow-hidden to lock size */}
            <div className="flex-grow flex items-center justify-center border-2 border-dashed border-gray-100 mt-4 overflow-hidden">
              {timetableImage ? (
                <img
                  src={timetableImage}
                  alt="Time Table"
                  /* object-contain ensures the image stays within bounds without cropping */
                  className="max-w-full max-h-full object-contain block"
                />
              ) : (
                <div className="text-gray-400 flex flex-col items-center print:hidden">
                  <p className="text-sm italic">Drag and drop or upload Time Table image</p>
                </div>
              )}
            </div>

            <div className="mt-4 text-[10px] italic border-t pt-2 text-right">
              Page |
            </div>
          </div>
        </div>
      ),
      students: (
        <div key="students" className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}>
          <div className="a4-inner p-[15mm] border-[1px] border-black h-full flex flex-col">
            <BlueHeader text="LIST OF STUDENTS" />

            {/* Table Section */}
            <div className="flex-1 overflow-y-auto mt-4">
              <table className={`w-full border-collapse border border-black ${studentFontSize}`}>
                <thead>
                  <tr className="bg-[#dbeafe]">
                    <th className="border border-black p-1 w-10">S.No.</th>
                    <th className="border border-black p-1">Univ Roll No.</th>
                    <th className="border border-black p-1">College Roll No.</th>
                    <th className="border border-black p-1 text-left">Student Name</th>
                    <th className="border border-black p-1 w-12 print:hidden">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={i} className={studentRowHeight}>
                      <td className="border border-black text-center">{i + 1}</td>
                      <td className="border border-black text-center">
                        <input className="w-full text-center outline-none bg-transparent" value={s.univRoll} onChange={(e) => updateStudent(i, "univRoll", e.target.value)} />
                      </td>
                      <td className="border border-black text-center">
                        <input className="w-full text-center outline-none bg-transparent" value={s.collegeRoll} onChange={(e) => updateStudent(i, "collegeRoll", e.target.value)} />
                      </td>
                      <td className="border border-black px-2">
                        <input className="w-full outline-none bg-transparent" value={s.name} onChange={(e) => updateStudent(i, "name", e.target.value)} />
                      </td>
                      <td className="border border-black text-center print:hidden">
                        <button onClick={() => removeStudent(i)} className="text-red-500"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Control Buttons */}
            <div className="mt-4 print:hidden flex justify-center gap-4">
              <button
                onClick={addStudent}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2"
              >
                <Plus size={18} /> Add Student Row
              </button>

              <label className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold cursor-pointer flex items-center gap-2">
                <Plus size={18} /> Insert Excel File
                <input
                  type="file"
                  className="hidden"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleExcelUpload}
                />
              </label>
            </div>

            <div className="mt-4 text-[10px] italic border-t pt-2 text-right">Page | </div>
          </div>
        </div>
      ),
      syllabus: (() => {
        const units = courseInfo?.units || [];
        const textBooks = courseInfo?.textBooks || [];
        const referenceBooks = courseInfo?.referenceBooks || [];
        const courseOutcomes = courseInfo?.courseOutcomes || [];

        // APPROX ITEMS PER PAGE
        const FIRST_PAGE_UNITS = 3;
        const OTHER_PAGE_UNITS = 4;

        // SPLIT UNITS INTO PAGES
        const pages = [];

        // FIRST PAGE
        pages.push({
          units: units.slice(0, FIRST_PAGE_UNITS),
          first: true
        });

        // REMAINING PAGES
        let remaining = units.slice(FIRST_PAGE_UNITS);

        while (remaining.length > 0) {
          pages.push({
            units: remaining.slice(0, OTHER_PAGE_UNITS),
            first: false
          });

          remaining = remaining.slice(OTHER_PAGE_UNITS);
        }

        return pages.map((page, pageIndex) => (
          <div
            key={`syllabus-${pageIndex}`}
            className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""
              }`}
          >
            <div className="a4-inner p-[15mm] border border-black flex flex-col h-full overflow-hidden">

              {/* HEADER */}
              <BlueHeader text="COURSE SYLLABUS" />

              {/* ONLY ON FIRST PAGE */}
              {page.first && (
                <>
                  {/* COURSE INFO */}
                  <table className="w-full border border-black text-[11px] mb-5">
                    <tbody>
                      <tr>
                        <td className="border border-black p-2">
                          <strong>Course Code:</strong>{" "}
                          {courseInfo?.courseCode || "N/A"}
                        </td>

                        <td className="border border-black p-2">
                          <strong>Semester:</strong>{" "}
                          {courseInfo?.semester || "N/A"}
                        </td>
                      </tr>

                      <tr>
                        <td className="border border-black p-2">
                          <strong>Course Type:</strong>{" "}
                          {courseInfo?.courseType || "N/A"}
                        </td>

                        <td className="border border-black p-2">
                          <strong>Credits:</strong>{" "}
                          {courseInfo?.credits || "N/A"}
                        </td>
                      </tr>

                      <tr>
                        <td className="border border-black p-2">
                          <strong>Teaching Hours:</strong>{" "}
                          {courseInfo?.teachingHours || "N/A"}
                        </td>

                        <td className="border border-black p-2">
                          <strong>Total Units:</strong>{" "}
                          {units.length || 0}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* COURSE NAME */}
                  <div className="text-center text-[18px] font-bold uppercase underline mb-5">
                    {courseInfo?.courseName || "Course Name"}
                  </div>

                  {/* COURSE OUTCOMES */}
                  <div className="mb-6">
                    <h3 className="font-bold text-[13px] mb-2 underline">
                      Course Outcomes (COs)
                    </h3>

                    <table className="w-full border border-black text-[11px]">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black p-2 w-[70px]">
                            CO#
                          </th>

                          <th className="border border-black p-2 text-left">
                            Description
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {courseOutcomes.map((co, index) => (
                          <tr key={index}>
                            <td className="border border-black p-2 text-center font-bold">
                              CO{index + 1}
                            </td>

                            <td className="border border-black p-2">
                              {co}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* DETAILED SYLLABUS */}
              <div className="flex-1">

                <h3 className="font-bold text-[13px] mb-3 underline">
                  Detailed Syllabus
                </h3>

                {page.units.map((unit, index) => (
                  <div
                    key={unit._id || index}
                    className="mb-4 border-b border-gray-300 pb-3 break-inside-avoid"
                  >
                    {/* UNIT HEADER */}
                    <div className="flex justify-between items-center mb-1">
                      <div className="font-bold text-[12px]">
                        {unit.unitNumber} : {unit.name}
                      </div>

                      <div className="text-[11px] font-semibold">
                        {unit.duration}
                      </div>
                    </div>

                    {/* TOPICS */}
                    <div className="text-[11px] text-justify leading-relaxed whitespace-pre-wrap">
                      {(unit.topics || []).join(", ")}
                    </div>
                  </div>
                ))}
              </div>

              {/* ONLY ON LAST PAGE */}
              {pageIndex === pages.length - 1 && (
                <div className="grid grid-cols-2 gap-6 border-t border-black pt-4 text-[11px]">

                  {/* TEXT BOOKS */}
                  <div>
                    <h4 className="font-bold underline mb-2">
                      Text Books
                    </h4>

                    <ol className="list-decimal ml-4 space-y-1">
                      {textBooks.map((book, index) => (
                        <li key={index}>{book}</li>
                      ))}
                    </ol>
                  </div>

                  {/* REFERENCE BOOKS */}
                  <div>
                    <h4 className="font-bold underline mb-2">
                      Reference Books
                    </h4>

                    <ol className="list-decimal ml-4 space-y-1">
                      {referenceBooks.map((book, index) => (
                        <li key={index}>{book}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {/* FOOTER */}
              <div className="mt-4 pt-2 border-t text-right text-[10px] italic">
                Page | {pageIndex + 1}
              </div>

            </div>
          </div>
        ));
      })(),
      co: (
        <div
          key="co"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl mb-10" : ""}`}
        >
          <div className="a4-inner p-[20mm] border-[1px] border-black h-full flex flex-col">
            <BlueHeader text="COURSE OUTCOMES (CO)" />
            <div className="mb-6 grid grid-cols-2 text-sm font-bold border-b pb-4">
              <div>Course Name: {courseInfo.courseName}</div>
              <div className="text-right">
                Course Code: {courseInfo.courseCode}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <table className="w-full border-collapse border border-black mt-4 text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-black p-2 w-16">CO#</th>
                    <th className="border border-black p-2 text-left">
                      Statements
                    </th>
                    <th className="border border-black p-2 w-12 print:hidden"></th>
                  </tr>
                </thead>
                <tbody>
                  {cos.map((co, i) => (
                    <tr key={i}>
                      <td className="border border-black p-2 text-center font-bold">
                        {co.id}
                      </td>
                      <td className="border border-black p-2 leading-relaxed">
                        <textarea
                          className="w-full bg-transparent outline-none resize-none"
                          rows={2}
                          value={co.statement}
                          onChange={(e) => updateCO(i, e.target.value)}
                          placeholder="Enter CO statement..."
                        />
                      </td>
                      <td className="border border-black p-2 text-center print:hidden">
                        <button
                          onClick={() => removeCO(i)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 print:hidden flex justify-center">
              <button
                onClick={addCO}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-blue-700"
              >
                <Plus size={16} /> Add Course Outcome
              </button>
            </div>

            <div className="mt-auto pt-4 text-[10px] text-right italic">
              Page |{" "}
            </div>
          </div>
        </div>
      ),
      course_plan: (
        <div
          key="course_plan"
          className={`a4-page font-tnr ${!isPrint ? "shadow-2xl bg-white" : ""
            }`}
        >

          <div className="a4-inner">

            {/* TITLE */}
            <div className="flex justify-center mb-5">
              <div className="bg-[#1e40af] text-white px-8 py-2 shadow-md">
                <h2 className="text-sm font-bold uppercase tracking-widest">
                  Course Planned Period Scheme
                </h2>
              </div>
            </div>

            {/* CONTENT */}
            <div className="course-plan-wrapper">

              {/* META TABLE */}
              <div className="grid grid-cols-12 border border-black text-[11px] mb-4 bg-slate-50 font-bold">

                <div className="col-span-3 border-r border-b border-black p-1.5">
                  GNDEC
                </div>

                <div className="col-span-9 border-b border-black p-1.5 flex items-center gap-2">
                  DEPARTMENT:
                  <input
                    value={coursePlanDepartment}
                    onChange={(e) =>
                      setCoursePlanDepartment(e.target.value)
                    }
                    disabled={!isEditMode}
                    className="px-2 py-1 rounded text-[10px] w-32 bg-slate-50"
                  />
                </div>

                <div className="col-span-6 border-r border-b border-black p-1.5">
                  Subject: {courseInfo.courseName}
                </div>

                <div className="col-span-6 border-b border-black p-1.5">
                  Course Code: {courseInfo.courseCode}
                </div>

                <div className="col-span-4 border-r border-black p-1.5">
                  Year:
                  <input
                    value={coursePlanYear}
                    onChange={(e) =>
                      setCoursePlanYear(e.target.value)
                    }
                    className="ml-2 px-2 py-1 rounded text-[10px] w-20 bg-slate-50"
                    disabled={!isEditMode}
                  />
                </div>

                <div className="col-span-4 border-r border-black p-1.5">
                  Semester: {courseInfo.semester}
                </div>

                <div className="col-span-4 p-1.5">
                  Total Period: {coursePlanTotalPeriods}
                </div>
              </div>

              {/* TABLE */}
              {/* <div className="overflow-visible">
                {isEditMode ? (

                  // EDIT MODE = ONE BIG TABLE
                  renderCoursePlanTable(coursePlanRows)

                ) : (
                  // VIEW/PRINT MODE = PAGINATED
                  (() => {
                    let rowOffset = 0;
                    return generateCoursePlanPages().map((page, pageIndex) => {
                      const table = renderCoursePlanTable(page.rows, rowOffset);
                      rowOffset += page.rows.length; // <-- update offset for next page

                      return (
                        <div
                          key={pageIndex}

                        >

                          {pageIndex > 0 && (
                            <div
                              style={{
                                height: "20px",
                              }}
                            />
                          )}

                          {renderCoursePlanTable(
                            page.rows
                          )}

                        </div>
                      )}
                    )}
                  )
                )}
              </div> */}
              {/* <div className="overflow-visible">
                {isEditMode ? (
                  // EDIT MODE = all rows in one big table
                  renderCoursePlanTable(coursePlanRows)
                ) : (
                  // VIEW/PRINT MODE = paginated table with page breaks
                  (() => {
                    (() => {let rowOffset = 0;
                    return generateCoursePlanPages().map((page, pageIndex) => {
                      const table = renderCoursePlanTable(page.rows, rowOffset);
                      rowOffset += page.rows.length; // ← continuous Sr. numbering

                      return (
                        <div
                          key={pageIndex}
                          className="course-plan-page"
                        >
                          {pageIndex > 0 && (
                            <div
                              style={{
                                pageBreakBefore: "always",
                                breakBefore: "page",
                              }}
                            />
                          )}
                          {table}
                        </div>
                      );
                    });})
                  })()
                )}
              </div> */}
              <div className="overflow-visible">
                {isEditMode
                  ? renderCoursePlanTable(coursePlanRows)
                  : (
                    <>
                      {generateCoursePlanPages().map((page, pageIndex) => {
                        return (
                          <div key={pageIndex} className="course-plan-page">
                            {pageIndex > 0 && (
                              <div style={{ pageBreakBefore: "always" }} />
                            )}
                            {renderCoursePlanTable(page.rows, pageIndex * 10)}
                          </div>
                        );
                      })}
                    </>
                  )
                }
              </div>

              {/* ADD BUTTON */}
              {isEditMode && (
                <div className="mt-4 flex justify-center print:hidden">
                  <button
                    onClick={handleCoursePlanAddRow}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2"
                  >
                    <Plus size={14} />
                    Add Row
                  </button>
                </div>
              )}

            </div>

          </div>

        </div>
      ),
      mapping: <MappingPage key="mapping"
        isPrint={isPrint}
        cos={cos}
        courseInfo={courseInfo}
        mappingData={mappingData}
        handleMappingChange={handleMappingChange}
        justifications={justifications}
        handleChange={handleChange}
        isEditMode={isEditMode} />,
      ...Object.fromEntries(
        tableOfContentsItems
          .slice(9)
          .map((item) => [
            item.id,
            <WorkspacePage
              key={item.id}
              id={item.id}
              title={item.title.toUpperCase()}
              isPrint={isPrint}
            />,
          ])
      ),
    };

    if (activeTab === "combined") {
      const order = [
        "front",
        "index",
        "vision",
        "peo",
        "po",
        "schedule",
        "students",
        "syllabus",
        "co",
        "mapping",
        "course_plan",
        ...tableOfContentsItems.slice(8).map((i) => i.id),
      ];
      return order.flatMap((key) => pages[key]);
    }

    return pages[activeTab] || pages.front;
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-100 text-slate-900 overflow-x-hidden">
      {/* HEADER SECTION */}
      <header className="w-full bg-slate-900 text-white print:hidden sticky top-0 z-[100] shadow-2xl">
        <div className="px-6 py-3 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Layers className="text-blue-400" size={24} />
            <span className="font-black text-lg uppercase tracking-tighter">
              GNDEC COURSE MANAGEMENT
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* EDIT MODE TOGGLE */}
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
              <input
                type="checkbox"
                checked={isEditMode}
                onChange={() => setIsEditMode(!isEditMode)}
                className="accent-blue-500 w-4 h-4 cursor-pointer"
              />
              Edit Mode
            </label>

            <button
              onClick={() => window.print()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all text-sm shadow-lg"
            >
              <Printer size={16} /> Print Report
            </button>
          </div>
        </div>

        {/* NAV BAR */}
        <nav className="flex items-center gap-1 px-4 py-2 bg-slate-800 overflow-x-visible relative">
          <div className="flex sticky top-0 items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth flex-nowrap">
            <button
              onClick={() => setActiveTab("setup")}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === "setup"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-slate-700"
                }`}
            >
              Setup
            </button>
            <button
              onClick={() => setActiveTab("front")}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === "front"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-slate-700"
                }`}
            >
              Front
            </button>
            <button
              onClick={() => setActiveTab("index")}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === "index"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-slate-700"
                }`}
            >
              Index
            </button>

            <div className="h-4 w-[1px] bg-slate-600 mx-2 flex-shrink-0" />

            {tableOfContentsItems.slice(0, 8).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === item.id
                  ? "bg-blue-600 text-white shadow-inner"
                  : "text-slate-400 hover:bg-slate-700"
                  }`}
              >
                <item.icon size={14} /> {item.title}
              </button>
            ))}
          </div>

          <div className="h-4 w-[1px] bg-slate-600 mx-2 flex-shrink-0" />

          {/* DROPDOWN MENU */}
          <div className="relative flex-shrink-0" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${isMenuOpen
                ? "bg-white text-slate-900"
                : "bg-slate-700 text-white hover:bg-slate-600"
                }`}
            >
              More Sections{" "}
              <ChevronDown
                size={14}
                className={`transition-transform ${isMenuOpen ? "rotate-180" : ""
                  }`}
              />
            </button>

            {isMenuOpen && (
              <div className="fixed md:absolute top-[108px] md:top-full right-4 md:right-0 mt-2 bg-white text-slate-900 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.5)] rounded-xl border border-slate-200 py-3 w-72 max-h-[70vh] overflow-y-auto z-[200] ring-1 ring-black ring-opacity-10">
                <div className="px-4 pb-2 mb-2 border-b border-slate-100 flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Navigation
                  </span>
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X size={14} />
                  </button>
                </div>
                {tableOfContentsItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-xs font-bold flex items-center gap-3 transition-colors border-l-4 ${activeTab === item.id
                      ? "bg-blue-50 text-blue-700 border-blue-600"
                      : "hover:bg-slate-50 border-transparent"
                      }`}
                  >
                    <span className="text-slate-300 w-4 font-mono text-[10px]">
                      {item.sNo}
                    </span>
                    <item.icon
                      size={14}
                      className={
                        activeTab === item.id
                          ? "text-blue-600"
                          : "text-slate-400"
                      }
                    />
                    {item.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab("combined")}
            className={`ml-4 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${activeTab === "combined"
              ? "bg-emerald-600 text-white"
              : "bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white"
              }`}
          >
            Full View
          </button>
        </nav>
      </header>

      {/* CONTENT AREA */}
      <main className="flex-1 flex flex-col items-center p-6 lg:p-12 overflow-y-auto no-scrollbar scroll-smooth">
        {activeTab === "setup" ? (
          <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 transform transition-all hover:scale-[1.01]">
            <div className="bg-slate-900 p-10 text-white">
              <h1 className="text-4xl font-black uppercase tracking-tight text-center">
                Project Configuration
              </h1>
            </div>
            <div className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Course Title Dropdown */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Course Title
                  </label>
                  <select
                    disabled={!isEditMode}
                    className={`w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold focus:border-blue-400 transition-all cursor-pointer ${isEditMode ? "focus:border-blue-400" : "opacity-60 cursor-not-allowed"}`}
                    value={courseInfo.courseName}
                    onChange={(e) => handleNameChange(e.target.value)}
                  >
                    <option value="">Select Course Title...</option>
                    {COURSE_LIST.map((course) => (
                      <option key={course.name} value={course.name}>
                        {course.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subject Code Dropdown */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Subject Code
                  </label>
                  <select
                    disabled={!isEditMode}
                    className={`w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold focus:border-blue-400 transition-all cursor-pointer ${isEditMode ? "focus:border-blue-400" : "opacity-60 cursor-not-allowed"}`}
                    value={courseInfo.courseCode}
                    onChange={(e) => handleCodeChange(e.target.value)}
                  >
                    <option value="">Select Subject Code...</option>
                    {COURSE_LIST.map((course) => (
                      <option key={course.code} value={course.code}>
                        {course.code}
                      </option>
                    ))}
                  </select>
                </div>

                {/* REST OF THE INPUTS */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Coordinator Name
                  </label>
                  <input
                    disabled={!isEditMode}
                    className={`w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold focus:border-blue-400 transition-all ${isEditMode ? "focus:border-blue-400" : "opacity-60 cursor-not-allowed"}`}
                    value={courseInfo.coordinator}
                    onChange={(e) => handleInfoChange("coordinator", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Designation
                  </label>
                  <input
                    disabled={!isEditMode}
                    className={`w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold focus:border-blue-400 transition-all ${isEditMode ? "focus:border-blue-400" : "opacity-60 cursor-not-allowed"}`}
                    value={courseInfo.designation}
                    onChange={(e) => handleInfoChange("designation", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Semester
                  </label>

                  <input
                    disabled
                    className={`w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold cursor-not-allowed ${isEditMode ? "focus:border-blue-400" : "opacity-60 cursor-not-allowed"}`}
                    value={courseInfo.semester}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Session
                  </label>

                  <input
                    disabled
                    className={`w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold cursor-not-allowed ${isEditMode ? "focus:border-blue-400" : "opacity-60 cursor-not-allowed"}`}
                    value={(() => {
                      const now = new Date();
                      const month = now.getMonth();
                      const year = now.getFullYear();

                      if (month === 11 || month <= 4) {
                        return `January ${year + (month === 11 ? 1 : 0)} - June ${year + (month === 11 ? 1 : 0)}`;
                      }

                      return `July ${year} - December ${year}`;
                    })()}
                    readOnly
                  />
                </div>
              </div>
              <button
                onClick={() => setActiveTab("front")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-200 flex items-center justify-center gap-3 active:scale-95 transition-all"
              >
                Generate File <ArrowRight size={20} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center w-full">
            {renderActivePage()}
          </div>
        )}
      </main>

      <style>{`

        /* =========================
            PAGE SETUP
        ========================= */

        @page {
          size: A4;
          margin: 0;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #f1f5f9;
          overflow-x: hidden;
        }

        /* =========================
            A4 PAGE STRUCTURE
        ========================= */

        // .a4-page {
        //   width: 210mm;
        //   min-height: 297mm;
        //   background: white;
        //   box-sizing: border-box;
        //   page-break-after: always;
        //   overflow: hidden;
        // }
        .a4-page {
          width: 210mm;
          min-height: 297mm;
          background: white;
          box-sizing: border-box;
          page-break-after: always;
          position: relative;
          overflow: visible;
        }

        // .a4-inner {
        //   min-height: 297mm;
        //   padding: 12mm;
        //   box-sizing: border-box;
        //   display: flex;
        //   flex-direction: column;
        // }
        .a4-inner {
          min-height: 297mm;
          display: flex;
          flex-direction: column;
          padding: 12mm;
          box-sizing: border-box;
          overflow: visible;
        }

        /* =========================
            TYPOGRAPHY
        ========================= */

        .font-tnr {
          font-family: "Times New Roman", Times, serif;
        }

        input::placeholder,
        textarea::placeholder {
          color: #cbd5e1;
        }

        .list-lower-alpha {
          list-style-type: lower-alpha;
        }

        /* =========================
            UTILITIES
        ========================= */

        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .page-break {
          page-break-before: always;
          break-before: page;
        }

        .break-inside-avoid {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        /* =========================
            DROPDOWN SCROLLBAR
        ========================= */

        div[class*="z-[200]"]::-webkit-scrollbar {
          width: 6px;
        }

        div[class*="z-[200]"]::-webkit-scrollbar-track {
          background: #f1f5f9;
        }

        div[class*="z-[200]"]::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 999px;
        }

        div[class*="z-[200]"]::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        /* =========================
            RESPONSIVE A4 PREVIEW
        ========================= */

        @media screen and (max-width: 900px) {

          .a4-page {
            transform: scale(0.46);
            transform-origin: top center;
            margin-bottom: -160mm;
          }

        }

        /* =========================
            TABLE DEFAULTS
        ========================= */

        table {
          width: 100%;
          border-collapse: collapse;
        }

        thead {
          display: table-header-group;
        }

        tfoot {
          display: table-footer-group;
        }

        td,
        th {
          vertical-align: top;
          word-break: break-word;
        }

        tr {
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* =========================
          COURSE PLAN
        ========================= */

        .course-plan-wrapper {
          width: 100%;
          overflow: visible;
        }

        .course-plan-table {
          width: 100%;
          border-collapse: collapse;
        }

        .course-plan-table thead {
          display: table-header-group;
        }

        .course-plan-table tfoot {
          display: table-footer-group;
        }

        .course-plan-row {
          page-break-inside: avoid;
          break-inside: avoid-page;
        }

        .course-plan-table td,
        .course-plan-table th {
          vertical-align: top;
          word-break: break-word;
        }

        
        /* =========================
            SCREEN VIEW
        ========================= */

        @media screen {

          .a4-page {
            box-shadow:
              0 25px 50px -12px rgba(0,0,0,0.25),
              0 0 0 1px rgba(0,0,0,0.05);
            margin-bottom: 40px;
          }

        }

        /* =========================
            PRINT STYLES
        ========================= */

        @media print {

          html,
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
          }

          header {
            display: none !important;
          }

          main {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            display: block !important;
            overflow: visible !important;
          }

          .a4-page {
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            border: none !important;
            overflow: visible !important;
            page-break-after: always;
          }

          .a4-inner {
            min-height: 297mm !important;
            overflow: visible !important;
            border: 1px solid black !important;
          }

          .course-plan-wrapper {
            overflow: visible !important;
          }

          .course-plan-table {
            page-break-inside: auto;
          }

          .course-plan-table thead {
            display: table-header-group;
          }

          .course-plan-table tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          .course-plan-table td,
          .course-plan-table th {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          .print\\:hidden {
            display: none !important;
          }

          button,
          input,
          select,
          textarea {
            background: transparent !important;
            box-shadow: none !important;
          }

        }

        /* =========================
          PRINT FIXES
        ========================= */

        @media print {

          .course-plan-wrapper {
            overflow: visible !important;
          }

          .course-plan-table {
            page-break-inside: auto;
          }

          .course-plan-table thead {
            display: table-header-group;
          }

          .course-plan-table tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          .course-plan-table td,
          .course-plan-table th {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }


      `}</style>
    </div>
  );
};

export default App;