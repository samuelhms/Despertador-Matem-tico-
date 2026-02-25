export interface MathProblem {
  text: string;
  answer: number;
}

export function generateMathProblem(difficulty: string): MathProblem {
  let num1: number, num2: number, op: string, answer: number;

  switch (difficulty) {
    case 'easy':
      // 1 digit + 1 digit (1-9)
      num1 = Math.floor(Math.random() * 9) + 1;
      num2 = Math.floor(Math.random() * 9) + 1;
      op = '+';
      answer = num1 + num2;
      break;
      
    case 'hard':
      // Mix of 3-digit * 1-digit OR 2-digit * 2-digit
      if (Math.random() > 0.5) {
        num1 = Math.floor(Math.random() * 900) + 100; // 100-999
        num2 = Math.floor(Math.random() * 8) + 2;     // 2-9
      } else {
        num1 = Math.floor(Math.random() * 90) + 10;   // 10-99
        num2 = Math.floor(Math.random() * 90) + 10;   // 10-99
      }
      op = '×';
      answer = num1 * num2;
      break;
      
    case 'medium':
    default:
      // 3 digits + 2 digits (100-999 + 10-99)
      num1 = Math.floor(Math.random() * 900) + 100;
      num2 = Math.floor(Math.random() * 90) + 10;
      op = '+';
      answer = num1 + num2;
      break;
  }

  return {
    text: `${num1} ${op} ${num2}`,
    answer
  };
}
