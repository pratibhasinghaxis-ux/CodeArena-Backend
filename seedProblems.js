require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('../models/Problem');

const problems = [
  {
    title: 'Sum of Two Numbers',
    difficulty: 'Easy',
    description: 'You are given two integers. Print their sum.',
    inputFormat: 'A single line containing two integers a and b, separated by a space.',
    outputFormat: 'Print the value of a + b.',
    sampleInput: '3 5',
    sampleOutput: '8',
    testCases: [
      { input: '3 5', expectedOutput: '8' },
      { input: '-4 10', expectedOutput: '6' },
      { input: '100 250', expectedOutput: '350' }
    ]
  },
  {
    title: 'Even or Odd',
    difficulty: 'Easy',
    description: 'You are given an integer. Print EVEN if it is even, otherwise print ODD.',
    inputFormat: 'A single integer n.',
    outputFormat: 'Print EVEN or ODD.',
    sampleInput: '7',
    sampleOutput: 'ODD',
    testCases: [
      { input: '7', expectedOutput: 'ODD' },
      { input: '12', expectedOutput: 'EVEN' },
      { input: '0', expectedOutput: 'EVEN' }
    ]
  },
  {
    title: 'Factorial',
    difficulty: 'Easy',
    description: 'You are given a number n. Print its factorial, where n! = 1 x 2 x ... x n and 0! = 1.',
    inputFormat: 'A single integer n (0 <= n <= 12).',
    outputFormat: 'Print the factorial of n.',
    sampleInput: '5',
    sampleOutput: '120',
    testCases: [
      { input: '5', expectedOutput: '120' },
      { input: '0', expectedOutput: '1' },
      { input: '10', expectedOutput: '3628800' }
    ]
  },
  {
    title: 'Reverse a String',
    difficulty: 'Easy',
    description: 'You are given a string. Print the string in reverse order.',
    inputFormat: 'A single line containing a string with no spaces.',
    outputFormat: 'Print the reversed string.',
    sampleInput: 'hello',
    sampleOutput: 'olleh',
    testCases: [
      { input: 'hello', expectedOutput: 'olleh' },
      { input: 'CodeArena', expectedOutput: 'anerAedoC' },
      { input: 'a', expectedOutput: 'a' }
    ]
  },
  {
    title: 'Palindrome Check',
    difficulty: 'Easy',
    description: 'You are given a string. Print YES if it reads the same forwards and backwards, otherwise print NO.',
    inputFormat: 'A single line containing a lowercase string with no spaces.',
    outputFormat: 'Print YES or NO.',
    sampleInput: 'madam',
    sampleOutput: 'YES',
    testCases: [
      { input: 'madam', expectedOutput: 'YES' },
      { input: 'hello', expectedOutput: 'NO' },
      { input: 'racecar', expectedOutput: 'YES' }
    ]
  },
  {
    title: 'Sum of Digits',
    difficulty: 'Easy',
    description: 'You are given a positive integer. Print the sum of all its digits.',
    inputFormat: 'A single positive integer n.',
    outputFormat: 'Print the sum of the digits of n.',
    sampleInput: '1234',
    sampleOutput: '10',
    testCases: [
      { input: '1234', expectedOutput: '10' },
      { input: '9', expectedOutput: '9' },
      { input: '99999', expectedOutput: '45' }
    ]
  },
  {
    title: 'Count Vowels',
    difficulty: 'Easy',
    description: 'You are given a lowercase string. Count how many vowels (a, e, i, o, u) it contains.',
    inputFormat: 'A single line containing a lowercase string with no spaces.',
    outputFormat: 'Print the number of vowels.',
    sampleInput: 'education',
    sampleOutput: '5',
    testCases: [
      { input: 'education', expectedOutput: '5' },
      { input: 'rhythm', expectedOutput: '0' },
      { input: 'programming', expectedOutput: '3' }
    ]
  },
  {
    title: 'Maximum in Array',
    difficulty: 'Easy',
    description: 'You are given an array of integers. Print the largest element in the array.',
    inputFormat: 'The first line contains n, the number of elements. The second line contains n integers separated by spaces.',
    outputFormat: 'Print the largest element.',
    sampleInput: '5\n3 9 2 7 1',
    sampleOutput: '9',
    testCases: [
      { input: '5\n3 9 2 7 1', expectedOutput: '9' },
      { input: '3\n-5 -2 -9', expectedOutput: '-2' },
      { input: '1\n42', expectedOutput: '42' }
    ]
  },
  {
    title: 'Nth Fibonacci Number',
    difficulty: 'Medium',
    description: 'The Fibonacci series starts as 0, 1, 1, 2, 3, 5, 8, ... with indexing from 0. Given n, print the n-th Fibonacci number.',
    inputFormat: 'A single integer n (0 <= n <= 30).',
    outputFormat: 'Print the n-th Fibonacci number.',
    sampleInput: '6',
    sampleOutput: '8',
    testCases: [
      { input: '6', expectedOutput: '8' },
      { input: '0', expectedOutput: '0' },
      { input: '20', expectedOutput: '6765' }
    ]
  },
  {
    title: 'Prime Number Check',
    difficulty: 'Medium',
    description: 'You are given an integer. Print YES if it is a prime number, otherwise print NO.',
    inputFormat: 'A single integer n (n >= 1).',
    outputFormat: 'Print YES or NO.',
    sampleInput: '13',
    sampleOutput: 'YES',
    testCases: [
      { input: '13', expectedOutput: 'YES' },
      { input: '1', expectedOutput: 'NO' },
      { input: '100', expectedOutput: 'NO' }
    ]
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Problem.deleteMany({});
    await Problem.insertMany(problems);
    console.log(`${problems.length} problems added to the database`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seed();