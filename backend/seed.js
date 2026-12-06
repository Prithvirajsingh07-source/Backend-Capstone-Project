const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Course.deleteMany();
    await Assignment.deleteMany();
    await Submission.deleteMany();

    const admin = await User.create({
      name: 'Prof. Aarav Sharma',
      email: 'admin@smartlms.com',
      password: 'Admin@123',
      role: 'admin',
      department: 'Computer Science & Engineering'
    });

    const student = await User.create({
      name: 'Prithvi Raj Singh',
      email: 'student@smartlms.com',
      password: 'Student@123',
      role: 'student',
      department: 'Computer Science & Engineering'
    });

    const course1 = await Course.create({
      title: 'Full Stack MERN Web Development',
      code: 'CS401',
      description:
        'Master end-to-end web application engineering using MongoDB, Express.js, React.js, and Node.js with REST APIs, JWT authentication, and cloud deployment.',
      category: 'Web Development',
      level: 'Intermediate',
      duration: '10 Weeks',
      instructor: admin._id,
      instructorName: admin.name,
      enrolledStudents: [student._id],
      resources: [
        {
          title: 'Module 1: RESTful API Architecture & Express Middleware',
          type: 'note',
          description: 'Core principles of stateless REST services, HTTP status codes, and JWT verification.',
          content:
            '1. Use nouns for resource endpoints (/api/courses).
2. Validate incoming payloads with express-validator.
3. Protect sensitive routes using Bearer JWT tokens.'
        },
        {
          title: 'Module 2: React Hooks & Context State Management',
          type: 'link',
          description: 'Official React documentation and state architecture guide.',
          fileUrl: 'https://react.dev/learn'
        }
      ],
      discussions: [
        {
          user: student._id,
          userName: student.name,
          userRole: 'student',
          question: 'How should we handle CORS when deploying React on Vercel and Express on Render?',
          replies: [
            {
              user: admin._id,
              userName: admin.name,
              userRole: 'admin',
              message:
                'Configure the cors() middleware in server.js with your deployed Vercel domain stored in CLIENT_URL.'
            }
          ]
        }
      ]
    });

    const course2 = await Course.create({
      title: 'Design & Analysis of Algorithms',
      code: 'CS302',
      description:
        'Deep dive into asymptotic complexity, greedy strategies, dynamic programming, and shortest-path graph algorithms like Dijkstra and Bellman-Ford.',
      category: 'Algorithms',
      level: 'Advanced',
      duration: '8 Weeks',
      instructor: admin._id,
      instructorName: admin.name,
      enrolledStudents: [student._id],
      resources: [
        {
          title: 'Lecture Notes: Shortest Path Graph Algorithms',
          type: 'note',
          description: 'Comparison between Dijkstra (O(E log V)) and Bellman-Ford (O(VE)) with negative weight detection.',
          content:
            'Dijkstra uses a min-priority queue and requires non-negative edge weights. Bellman-Ford relaxes all edges V-1 times and detects negative cycles.'
        }
      ]
    });

    const course3 = await Course.create({
      title: 'Database Management Systems & MongoDB',
      code: 'CS305',
      description:
        'Relational modeling, normalization, indexing, aggregation pipelines, and document-oriented schema design.',
      category: 'Database Systems',
      level: 'Beginner',
      duration: '6 Weeks',
      instructor: admin._id,
      instructorName: admin.name,
      enrolledStudents: [],
      resources: [
        {
          title: 'Schema Design Patterns in MongoDB',
          type: 'note',
          description: 'Embedding vs Referencing documents for high-read workloads.',
          content: 'Embed 1-to-few subdocuments (like course resources); reference 1-to-many entities (like submissions).'
        }
      ]
    });

    student.enrolledCourses = [course1._id, course2._id];
    student.completedResources = [course1.resources[0]._id];
    await student.save();

    const assign1 = await Assignment.create({
      course: course1._id,
      title: 'Lab 1: Build JWT Authentication & Protected Routes',
      description:
        'Implement user signup, password hashing with bcrypt, login token generation, and role-based route protection.',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxMarks: 100,
      createdBy: admin._id
    });

    await Assignment.create({
      course: course2._id,
      title: 'Assignment 1: Graph Routing Complexity Report',
      description:
        'Benchmark Dijkstra and Bellman-Ford execution times across sparse and dense graphs of 500 to 5000 vertices.',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      maxMarks: 50,
      createdBy: admin._id
    });

    await Submission.create({
      assignment: assign1._id,
      course: course1._id,
      student: student._id,
      submissionText:
        'Implemented register and login endpoints using bcryptjs and jsonwebtoken. Tested Bearer token middleware on protected endpoints.',
      attachmentUrl: 'https://github.com/example/mern-auth-lab',
      status: 'Graded',
      marksObtained: 94,
      feedback: 'Clean middleware architecture and proper error status codes.',
      gradedAt: new Date()
    });

    console.log('Seed Data Successfully Inserted!');
    console.log('Admin Login: admin@smartlms.com / Admin@123');
    console.log('Student Login: student@smartlms.com / Student@123');
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
