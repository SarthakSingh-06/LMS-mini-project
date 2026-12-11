import bcrypt from 'bcryptjs';
import { db, pool } from './index.js';
import {
  users,
  courses,
  enrollments,
  materials,
  assignments,
  quizzes,
  gradeRecords
} from './schema.js';

async function seed() {
  const passwordHash = bcrypt.hashSync('Pass@123', 10);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db
    .insert(users)
    .values([
      {
        userId: 'A01',
        username: 'admin1',
        password: passwordHash,
        role: 'admin',
        name: 'Riya Sharma',
        email: 'riya.sharma@lms.edu',
        phone: '9876500001'
      },
      {
        userId: 'I201',
        username: 'instructor1',
        password: passwordHash,
        role: 'instructor',
        name: 'Amit Verma',
        department: 'CSE',
        email: 'amit.verma@lms.edu',
        phone: '9876500002'
      },
      {
        userId: 'S101',
        username: 'student1',
        password: passwordHash,
        role: 'student',
        name: 'Rahul Sharma',
        rollNo: '101',
        department: 'CSE',
        semester: 3,
        email: 'rahul.sharma@lms.edu',
        phone: '9876543210'
      }
    ])
    .onConflictDoNothing();

  await db
    .insert(courses)
    .values([
      {
        courseCode: 'CS302',
        courseTitle: 'Software Engineering',
        description: 'SDLC models, SRS documentation, UML diagrams, software testing, and metrics.',
        instructorId: 'I201',
        semester: 3
      },
      {
        courseCode: 'CS301',
        courseTitle: 'Data Structures & Algorithms',
        description: 'Linear and non-linear data structures, algorithm analysis, and graph traversal.',
        instructorId: 'I201',
        semester: 3
      }
    ])
    .onConflictDoNothing();

  await db
    .insert(enrollments)
    .values([{ courseCode: 'CS302', studentId: 'S101' }])
    .onConflictDoNothing();

  await db
    .insert(materials)
    .values([
      {
        materialId: 'M301',
        courseCode: 'CS302',
        title: 'Introduction to SDLC',
        type: 'PDF',
        fileUrl: '/materials/sdlc_intro.pdf',
        uploadedBy: 'I201'
      }
    ])
    .onConflictDoNothing();

  await db
    .insert(assignments)
    .values([
      {
        assignmentId: 'ASG101',
        courseCode: 'CS302',
        title: 'SRS Document Preparation',
        description: 'Prepare a complete IEEE-style SRS document for a Learning Management System.',
        deadline: nextWeek,
        maxMarks: 100,
        createdBy: 'I201'
      }
    ])
    .onConflictDoNothing();

  await db
    .insert(quizzes)
    .values([
      {
        quizId: 'QZ101',
        courseCode: 'CS302',
        title: 'SDLC & UML Basics Quiz',
        maxMarks: 30,
        createdBy: 'I201',
        questions: [
          {
            question: 'Which SDLC model is most suitable for an LMS with evolving requirements?',
            options: ['Waterfall Model', 'Agile Model', 'Big Bang Model', 'V-Model'],
            correctIndex: 1
          },
          {
            question: 'What does DFD stand for in Software Engineering?',
            options: ['Data File Diagram', 'Digital Flow Design', 'Data Flow Diagram', 'Direct Function Diagram'],
            correctIndex: 2
          },
          {
            question: 'What is the Cyclomatic Complexity V(G) when predicate nodes P = 4?',
            options: ['3', '4', '5', '6'],
            correctIndex: 2
          }
        ]
      }
    ])
    .onConflictDoNothing();

  await db
    .insert(gradeRecords)
    .values([
      {
        recordId: 'R401',
        studentId: 'S101',
        courseCode: 'CS302',
        marksObtained: 85,
        maxMarks: 100,
        grade: 'A'
      }
    ])
    .onConflictDoNothing();

  console.log('LMS PostgreSQL database seeded successfully.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
