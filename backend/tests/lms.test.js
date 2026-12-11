import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGrade } from '../utils/gradeUtils.js';
import { API_Error } from '../utils/api-error.js';
import { getWrongQuestions } from '../utils/quizUtils.js';

test('Unit Test: calculateGrade() boundary marks (0, 50, 75, 85, 100)', () => {
  assert.equal(calculateGrade(0, 100), 'F');
  assert.equal(calculateGrade(50, 100), 'C');
  assert.equal(calculateGrade(75, 100), 'B');
  assert.equal(calculateGrade(85, 100), 'A');
  assert.equal(calculateGrade(100, 100), 'A+');
});

test('TC-08: calculateGrade() throws API_Error(400) when marks exceed maxMarks', () => {
  assert.throws(
    () => calculateGrade(105, 100),
    (err) => err instanceof API_Error && err.statusCode === 400 && err.message === 'Marks cannot exceed maximum marks'
  );
});

test('TC-08 Boundary: calculateGrade() throws API_Error(400) for negative marks', () => {
  assert.throws(
    () => calculateGrade(-5, 100),
    (err) => err instanceof API_Error && err.statusCode === 400
  );
});

test('Quiz performance records only incorrect and unanswered questions with answer text', () => {
  const questions = [
    { question: 'First?', options: ['A', 'B'], correctIndex: 1 },
    { question: 'Second?', options: ['C', 'D'], correctIndex: 0 },
    { question: 'Third?', options: ['E', 'F'], correctIndex: 0 }
  ];

  assert.deepEqual(getWrongQuestions(questions, [0, 0]), [
    {
      questionNumber: 1,
      question: 'First?',
      selectedAnswer: 'A',
      correctAnswer: 'B'
    },
    {
      questionNumber: 3,
      question: 'Third?',
      selectedAnswer: 'Not answered',
      correctAnswer: 'E'
    }
  ]);
});
