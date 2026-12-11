import { API_Error } from './api-error.js';

/**
 * Calculates letter grade from marksObtained and maxMarks.
 * Implements the 4 decision conditions (P = 4, Cyclomatic Complexity V(G) = 5)
 * referenced in Experiments 10 & 11 of the SE Lab File.
 */
export function calculateGrade(marksObtained, maxMarks = 100) {
  if (marksObtained < 0 || marksObtained > maxMarks) {
    throw API_Error.badRequest('Marks cannot exceed maximum marks');
  }
  const percentage = (marksObtained / maxMarks) * 100;

  if (percentage >= 90) {
    return 'A+';
  } else if (percentage >= 80) {
    return 'A';
  } else if (percentage >= 70) {
    return 'B';
  } else if (percentage >= 50) {
    return 'C';
  } else {
    return 'F';
  }
}
