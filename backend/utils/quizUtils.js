export function getWrongQuestions(questions, answers) {
  return questions.flatMap((question, index) => {
    const selectedIndex = Number(answers[index]);
    if (selectedIndex === Number(question.correctIndex)) return [];

    return [{
      questionNumber: index + 1,
      question: question.question,
      selectedAnswer: question.options[selectedIndex] ?? 'Not answered',
      correctAnswer: question.options[question.correctIndex]
    }];
  });
}
