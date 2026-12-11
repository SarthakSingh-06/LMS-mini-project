import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  users,
  courses,
  enrollments,
  gradeRecords,
  submissions,
  quizAttempts,
  assignments
} from '../db/schema.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getGrades = asyncHandler(async (req, res) => {
  let rows = await db.select().from(gradeRecords);
  if (req.user.role === 'student') {
    rows = rows.filter((row) => row.studentId === req.user.userId);
  } else if (req.user.role === 'instructor') {
    const instructorCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.instructorId, req.user.userId));
    const courseCodes = new Set(instructorCourses.map((course) => course.courseCode));
    rows = rows.filter((row) => courseCodes.has(row.courseCode));
  }

  return API_Response.ok(res, 'Grades fetched', rows);
});

export const getReports = asyncHandler(async (req, res) => {
  const [allUsers, allCourses, allEnrollments, allGrades, allSubs, allAttempts, allAssignments] =
    await Promise.all([
      db.select().from(users),
      db.select().from(courses),
      db.select().from(enrollments),
      db.select().from(gradeRecords),
      db.select().from(submissions),
      db.select().from(quizAttempts),
      db.select().from(assignments)
    ]);

  const userCourses = req.user.role === 'instructor'
    ? allCourses.filter((course) => course.instructorId === req.user.userId)
    : req.user.role === 'student'
      ? allCourses.filter((course) =>
        allEnrollments.some(
          (enrollment) =>
            enrollment.courseCode === course.courseCode && enrollment.studentId === req.user.userId
        )
      )
      : allCourses;
  const courseCodes = new Set(userCourses.map((course) => course.courseCode));
  const visibleEnrollments = allEnrollments.filter((enrollment) =>
    courseCodes.has(enrollment.courseCode)
  );
  const visibleStudentIds = req.user.role === 'student'
    ? new Set([req.user.userId])
    : req.user.role === 'instructor'
      ? new Set(visibleEnrollments.map((enrollment) => enrollment.studentId))
      : new Set(allUsers.filter((user) => user.role === 'student').map((user) => user.userId));
  const visibleAssignments = allAssignments.filter((assignment) =>
    courseCodes.has(assignment.courseCode)
  );
  const visibleSubmissions = allSubs.filter(
    (submission) =>
      visibleStudentIds.has(submission.studentId) && courseCodes.has(submission.courseCode)
  );
  const visibleAttempts = allAttempts.filter(
    (attempt) =>
      visibleStudentIds.has(attempt.studentId) && courseCodes.has(attempt.courseCode)
  );
  const visibleGrades = allGrades.filter(
    (grade) =>
      visibleStudentIds.has(grade.studentId) && courseCodes.has(grade.courseCode)
  );

  const courseEnrollmentReport = userCourses.map((c) => ({
    courseCode: c.courseCode,
    courseTitle: c.courseTitle,
    semester: c.semester,
    enrolledCount: visibleEnrollments.filter((e) => e.courseCode === c.courseCode).length,
    assignmentCount: visibleAssignments.filter((a) => a.courseCode === c.courseCode).length
  }));

  const studentPerformanceReport = allUsers
    .filter((student) => student.role === 'student' && visibleStudentIds.has(student.userId))
    .map((student) => {
      const studentSubmissions = visibleSubmissions.filter(
        (submission) => submission.studentId === student.userId
      );
      const studentAttempts = visibleAttempts.filter(
        (attempt) => attempt.studentId === student.userId
      );
      const studentGrades = visibleGrades.filter((grade) => grade.studentId === student.userId);
      const studentEnrollments = visibleEnrollments.filter(
        (enrollment) => enrollment.studentId === student.userId
      );
      const scoredWork = [
        ...studentSubmissions
          .filter((submission) => submission.marksObtained !== null)
          .map((submission) => ({
            score: submission.marksObtained,
            maxMarks:
              allAssignments.find((assignment) => assignment.assignmentId === submission.assignmentId)
                ?.maxMarks || 100
          })),
        ...studentAttempts.map((attempt) => ({ score: attempt.score, maxMarks: attempt.maxMarks }))
      ];
      const totalPossible = scoredWork.reduce((sum, work) => sum + work.maxMarks, 0);
      const averageScore = totalPossible
        ? Math.round(
          (scoredWork.reduce((sum, work) => sum + work.score, 0) / totalPossible) * 100
        )
        : 0;

      return {
        studentId: student.userId,
        name: student.name,
        rollNo: student.rollNo,
        department: student.department,
        email: student.email,
        coursesEnrolled: studentEnrollments.length,
        assignmentsSubmitted: new Set(
          studentSubmissions.map((submission) => submission.assignmentId)
        ).size,
        quizzesAttempted: studentAttempts.length,
        averageMarks: studentGrades.length
          ? Math.round(
            studentGrades.reduce((sum, grade) => sum + grade.marksObtained, 0) /
              studentGrades.length
          )
          : 0,
        averageScore,
        assignments: studentSubmissions.map((submission) => ({
          title:
            allAssignments.find((assignment) => assignment.assignmentId === submission.assignmentId)
              ?.title || 'Assignment',
          courseCode: submission.courseCode,
          status: submission.status,
          marksObtained: submission.marksObtained,
          maxMarks:
            allAssignments.find((assignment) => assignment.assignmentId === submission.assignmentId)
              ?.maxMarks || 100,
          submittedAt: submission.submittedAt
        })),
        quizAttempts: studentAttempts.map((attempt) => ({
          quizTitle: attempt.quizTitle,
          courseCode: attempt.courseCode,
          score: attempt.score,
          maxMarks: attempt.maxMarks,
          attemptedAt: attempt.attemptedAt,
          wrongQuestions: attempt.wrongQuestions || []
        }))
      };
    });

  const instructorPerformanceReport = req.user.role === 'admin'
    ? allUsers
      .filter((user) => user.role === 'instructor')
      .map((instructor) => {
        const instructorCourses = allCourses.filter(
          (course) => course.instructorId === instructor.userId
        );
        return {
          instructorId: instructor.userId,
          name: instructor.name,
          department: instructor.department,
          coursesTeaching: instructorCourses.length,
          courses: instructorCourses.map((course) => ({
            courseCode: course.courseCode,
            courseTitle: course.courseTitle,
            assignmentCount: allAssignments.filter(
              (assignment) =>
                assignment.courseCode === course.courseCode &&
                assignment.createdBy === instructor.userId
            ).length,
            enrolledCount: allEnrollments.filter(
              (enrollment) => enrollment.courseCode === course.courseCode
            ).length
          }))
        };
      })
    : [];
  const totalStudents = new Set(visibleEnrollments.map((enrollment) => enrollment.studentId)).size;
  const studentAssignmentsSubmitted =
    req.user.role === 'student'
      ? new Set(visibleSubmissions.map((submission) => submission.assignmentId)).size
      : undefined;

  return API_Response.ok(res, 'Reports generated', {
    summary: {
      totalUsers: req.user.role === 'admin' ? allUsers.length : undefined,
      totalStudents:
        req.user.role === 'student'
          ? 0
          : req.user.role === 'instructor'
            ? totalStudents
            : allUsers.filter((user) => user.role === 'student').length,
      totalInstructors:
        req.user.role === 'admin'
          ? allUsers.filter((user) => user.role === 'instructor').length
          : undefined,
      totalCourses: userCourses.length,
      coursesTeaching: req.user.role === 'instructor' ? userCourses.length : undefined,
      coursesEnrolled: req.user.role === 'student' ? visibleEnrollments.length : undefined,
      totalSubmissions: visibleSubmissions.length,
      assignmentsSubmitted: studentAssignmentsSubmitted,
      totalQuizAttempts: visibleAttempts.length,
      quizzesAttempted: req.user.role === 'student' ? visibleAttempts.length : undefined
    },
    courseEnrollmentReport,
    studentPerformanceReport,
    instructorPerformanceReport
  });
});
