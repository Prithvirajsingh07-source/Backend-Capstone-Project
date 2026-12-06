# Smart Learning Management System (Smart LMS) - MERN Stack Capstone Project

A full-stack **Smart Learning Management System (LMS)** built with **MongoDB, Express.js, React.js, and Node.js (MERN)**. Designed for academic course management, resource sharing, assignment grading, and student analytics, complete with two custom value-added features (**Interactive Course Q&A Discussion Forum** and **Verifiable Course Completion Certificates**).

## Selected Theme & Added Features
**Theme 1: Smart Learning Management System (LMS)**
- **Core Features**:
  - Role-based Authentication & Authorization (`Student` & `Admin/Instructor`) using JWT & bcrypt.
  - Course Creation, Editing, Deletion, Search & Category Filtering.
  - Learning Resource Upload & Access (PDFs, Lecture Notes, External Materials via Multer & Static Hosting).
  - One-click Student Course Enrollment & Unenrollment.
  - Assignment Creation, Student Submission (text + file link/upload), and Instructor Grading with Feedback.
  - Student Progress Dashboard with dynamic completion percentage, grade averages, and enrolled course tracking.
- **2 Meaningful Extra Features (Criterion 5)**:
  1. **Interactive Course Q&A Discussion Forum**: Enrolled students and instructors can post questions, share doubts, and reply in real time within each course.
  2. **Auto-Generated Course Completion Certificate**: Once a student reaches 100% course progress (all assignments graded/completed), they can generate and print/download a verifiable completion certificate with a unique certificate ID.

## Tech Stack
- **Frontend**: React 18 (Vite), React Router v6, Axios, Lucide React Icons, Custom Responsive CSS.
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `express-validator`, `cors`, `dotenv`.
- **Database**: MongoDB (Local or MongoDB Atlas).
- **Deployment Ready**: Configured for **Vercel** (Frontend) and **Render** (Backend).

## Project Structure
```text
smart-lms-mern/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json
│   ├── package.json
│   └── .env.example
└── README.md
```

## Local Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env
npm run seed   # Optional: Seeds demo Admin, Student, Courses, Resources & Assignments
npm run dev    # Runs on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev    # Runs on http://localhost:5173
```

### Demo Credentials (After running `npm run seed`)
- **Admin / Instructor**: `admin@smartlms.com` / `Admin@123`
- **Student**: `student@smartlms.com` / `Student@123`

## Deployment Guide (Render + Vercel)

### Deploy Backend on Render (Free)
1. Push this repository to GitHub.
2. In [Render](https://render.com), select **New +** -> **Blueprint** and connect this repository.
3. Render reads `render.yaml` and creates the `smart-lms-api` web service on the Free plan. Enter your MongoDB Atlas connection string when prompted for `MONGO_URI`; `JWT_SECRET` is generated automatically.
4. Ensure your Atlas network access settings allow connections from Render. A local MongoDB address such as `127.0.0.1` is not reachable by Render.
5. After the service is healthy, copy its URL (e.g., `https://smart-lms-api.onrender.com`).

Free web services may spin down after inactivity and take some time to respond on the next request.

### Deploy Frontend on Vercel
1. Go to [Vercel](https://vercel.com) -> **Add New Project**.
2. Import the same GitHub repository and set **Root Directory** to `frontend`.
3. Framework Preset: **Vite**.
4. Add Environment Variable:
   - `VITE_API_URL`: `https://smart-lms-api.onrender.com/api`
5. Deploy and copy your live Vercel URL (e.g., `https://smart-lms-portal.vercel.app`).

## REST API Endpoints Summary
- `POST /api/auth/register` & `POST /api/auth/login` & `GET /api/auth/me`
- `GET /api/courses`, `GET /api/courses/:id`, `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id`
- `POST /api/courses/:id/enroll`, `POST /api/courses/:id/resources`
- `POST /api/courses/:id/discussions`, `POST /api/courses/:id/discussions/:postId/reply`
- `GET /api/assignments/course/:courseId`, `POST /api/assignments`, `POST /api/assignments/:id/submit`, `PUT /api/assignments/submission/:subId/grade`
- `GET /api/dashboard/student`, `GET /api/dashboard/admin`
