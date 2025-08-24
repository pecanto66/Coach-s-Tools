'use server';

/**
 * @fileOverview Calculates a student's average grade, rate of evolution, and rate of progression between trimesters.
 *
 * - calculateStudentGrades - A function that handles the grade calculation process.
 * - CalculateStudentGradesInput - The input type for the calculateStudentGrades function.
 * - CalculateStudentGradesOutput - The return type for the calculateStudentGrades function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateStudentGradesInputSchema = z.object({
  firstTrimester: z.union([z.string(), z.number()]).describe('The grade from the first trimester.'),
  secondTrimester: z.union([z.string(), z.number()]).describe('The grade from the second trimester.'),
  thirdTrimester: z.union([z.string(), z.number()]).describe('The grade from the third trimester.'),
});
export type CalculateStudentGradesInput = z.infer<typeof CalculateStudentGradesInputSchema>;

const CalculateStudentGradesOutputSchema = z.object({
  average: z.string().describe('The average grade across all three trimesters, formatted to two decimal places.'),
  evolution: z.string().describe('The rate of evolution between the first and third trimesters, formatted to two decimal places.'),
  progression: z.string().describe('The rate of progression between the first and second trimesters, formatted to two decimal places.'),
});
export type CalculateStudentGradesOutput = z.infer<typeof CalculateStudentGradesOutputSchema>;

export async function calculateStudentGrades(input: CalculateStudentGradesInput): Promise<CalculateStudentGradesOutput> {
  return calculateStudentGradesFlow(input);
}

const calculateStudentGradesPrompt = ai.definePrompt({
  name: 'calculateStudentGradesPrompt',
  input: {schema: CalculateStudentGradesInputSchema},
  output: {schema: CalculateStudentGradesOutputSchema},
  prompt: `Calculate the student's average grade, rate of evolution, and rate of progression between trimesters.

Format all numbers to two decimal places.

First Trimester Grade: {{{firstTrimester}}}
Second Trimester Grade: {{{secondTrimester}}}
Third Trimester Grade: {{{thirdTrimester}}}

Average: Calculate the average grade across all three trimesters.
Evolution: Calculate the rate of evolution between the first and third trimesters. Use this formula: ((Third Trimester - First Trimester) / First Trimester) * 100
Progression: Calculate the rate of progression between the first and second trimesters. Use this formula: ((Second Trimester - First Trimester) / First Trimester) * 100`,
});

const calculateStudentGradesFlow = ai.defineFlow(
  {
    name: 'calculateStudentGradesFlow',
    inputSchema: CalculateStudentGradesInputSchema,
    outputSchema: CalculateStudentGradesOutputSchema,
  },
  async input => {
    const firstTrimester = Number(input.firstTrimester);
    const secondTrimester = Number(input.secondTrimester);
    const thirdTrimester = Number(input.thirdTrimester);

    if (isNaN(firstTrimester) || isNaN(secondTrimester) || isNaN(thirdTrimester)) {
      throw new Error("Invalid grade format. Please provide numbers.");
    }
    
    if (firstTrimester === 0) {
       return {
          average: ((firstTrimester + secondTrimester + thirdTrimester) / 3).toFixed(2),
          evolution: "0.00",
          progression: "0.00",
       }
    }

    const average = ((firstTrimester + secondTrimester + thirdTrimester) / 3).toFixed(2);
    const evolution = (((thirdTrimester - firstTrimester) / firstTrimester) * 100).toFixed(2);
    const progression = (((secondTrimester - firstTrimester) / firstTrimester) * 100).toFixed(2);

    return {
      average: average,
      evolution: evolution,
      progression: progression,
    };
  }
);
