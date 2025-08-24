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
  averageT1T2: z.string().describe('The average grade between the first and second trimesters, formatted to two decimal places.'),
  averageT2T3: z.string().describe('The average grade between the second and third trimesters, formatted to two decimal places.'),
  generalAverage: z.string().describe('The average grade across all three trimesters, formatted to two decimal places.'),
  progressionT1T2: z.string().describe('The rate of progression between the first and second trimesters, formatted to two decimal places.'),
  progressionT2T3: z.string().describe('The rate of progression between the second and third trimesters, formatted to two decimal places.'),
  generalProgression: z.string().describe('The rate of progression between the first and third trimesters, formatted to two decimal places.'),
});
export type CalculateStudentGradesOutput = z.infer<typeof CalculateStudentGradesOutputSchema>;

export async function calculateStudentGrades(input: CalculateStudentGradesInput): Promise<CalculateStudentGradesOutput> {
  return calculateStudentGradesFlow(input);
}

const calculateStudentGradesPrompt = ai.definePrompt({
  name: 'calculateStudentGradesPrompt',
  input: {schema: CalculateStudentGradesInputSchema},
  output: {schema: CalculateStudentGradesOutputSchema},
  prompt: `Calculate the student's averages and progressions.

Format all numbers to two decimal places.

First Trimester Grade: {{{firstTrimester}}}
Second Trimester Grade: {{{secondTrimester}}}
Third Trimester Grade: {{{thirdTrimester}}}

Averages:
- Between T1 and T2
- Between T2 and T3
- General average (T1, T2, T3)

Progressions (as a percentage):
- Between T1 and T2. Formula: ((Second - First) / First) * 100
- Between T2 and T3. Formula: ((Third - Second) / Second) * 100
- General (between T1 and T3). Formula: ((Third - First) / First) * 100
`,
});

const calculateStudentGradesFlow = ai.defineFlow(
  {
    name: 'calculateStudentGradesFlow',
    inputSchema: CalculateStudentGradesInputSchema,
    outputSchema: CalculateStudentGradesOutputSchema,
  },
  async input => {
    const t1 = Number(input.firstTrimester);
    const t2 = Number(input.secondTrimester);
    const t3 = Number(input.thirdTrimester);

    if (isNaN(t1) || isNaN(t2) || isNaN(t3)) {
      throw new Error("Invalid grade format. Please provide numbers.");
    }
    
    const safeCalc = (numerator: number, denominator: number) => {
        return denominator === 0 ? "0.00" : (((numerator - denominator) / denominator) * 100).toFixed(2);
    }

    return {
      averageT1T2: ((t1 + t2) / 2).toFixed(2),
      averageT2T3: ((t2 + t3) / 2).toFixed(2),
      generalAverage: ((t1 + t2 + t3) / 3).toFixed(2),
      progressionT1T2: safeCalc(t2, t1),
      progressionT2T3: safeCalc(t3, t2),
      generalProgression: safeCalc(t3, t1),
    };
  }
);
