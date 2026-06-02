Syllabus Management Server

Setup (step-by-step for beginners):

1. Create a MongoDB Atlas account
   - Go to https://www.mongodb.com/cloud/atlas and sign up.
2. Create a free cluster
   - Follow the Atlas UI to create a free shared cluster.
3. Create a DB user
   - In Security -> Database Access, add a new database user and set a password.
4. Get connection string
   - In Connect -> Connect your application, copy the connection string and replace <password> and <dbname>.
5. Create a .env file in the `server` folder with:

   MONGO_URI=your_connection_string
   PORT=5001

6. Install dependencies (in server folder):
   npm install

   (The package.json already includes dependencies: express, mongoose, multer, pdf-parse, cors, dotenv)

7. Run the server in development mode:
   npm run dev

APIs

- POST /api/admin/upload
  - Accepts form-data with key `file` (PDF)
  - Returns parsed JSON preview (does NOT save)

- POST /api/admin/save
  - Accepts JSON body with parsed course or array of courses
  - Saves to MongoDB

- GET /api/courses
  - Returns all courses

- GET /api/courses/:courseCode
  - Returns a single course by code

- DELETE /api/admin/course/:id
  - Deletes a course by ID

Notes

- The parsing logic is in `parser/syllabusParser.js` and exported as `parseSyllabusText` so the existing client or other services can reuse it.
- The parser uses simple heuristics and will not be perfect for every syllabus layout. Tests with sample PDFs and minor adjustments may be necessary.
