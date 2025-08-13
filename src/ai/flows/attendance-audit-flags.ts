'use server';

/**
 * @fileOverview This file defines a Genkit flow for flagging unusual or inconsistent attendance records.
 *
 * It exports:
 * - `AttendanceAuditFlagsInput`: The input type for the attendanceAuditFlags function.
 * - `AttendanceAuditFlagsOutput`: The output type for the attendanceAuditFlags function.
 * - `attendanceAuditFlags`: An async function that takes `AttendanceAuditFlagsInput` and returns a Promise of `AttendanceAuditFlagsOutput`.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AttendanceRecordSchema = z.object({
  employeeId: z.string().describe('Unique identifier for the employee.'),
  date: z.string().describe('Date of the attendance record (YYYY-MM-DD).'),
  signInTimestamp: z.string().optional().describe('Timestamp of sign-in (ISO format).'),
  signOutTimestamp: z.string().optional().describe('Timestamp of sign-out (ISO format).'),
  status: z.string().describe('Attendance status (e.g., Present, Absent, Late).'),
});

const AttendanceAuditFlagsInputSchema = z.object({
  attendanceRecords: z.array(AttendanceRecordSchema).describe('Array of attendance records to audit.'),
  expectedAttendance: z.array(z.object({
    employeeId: z.string().describe('Employee id'),
    date: z.string().describe('Date (YYYY-MM-DD) the employee was expected to be present'),
  })).describe('List of employee ids and dates when attendance was expected'),
});
export type AttendanceAuditFlagsInput = z.infer<typeof AttendanceAuditFlagsInputSchema>;

const AuditFlagSchema = z.object({
  employeeId: z.string().describe('The employee ID associated with the flagged record.'),
  date: z.string().describe('The date of the flagged record (YYYY-MM-DD).'),
  reason: z.string().describe('The reason for flagging the record.'),
  severity: z.string().describe('Severity of the flag, e.g., low, medium, high'),
});

const AttendanceAuditFlagsOutputSchema = z.object({
  flags: z.array(AuditFlagSchema).describe('Array of audit flags for unusual attendance records.'),
});
export type AttendanceAuditFlagsOutput = z.infer<typeof AttendanceAuditFlagsOutputSchema>;

export async function attendanceAuditFlags(input: AttendanceAuditFlagsInput): Promise<AttendanceAuditFlagsOutput> {
  return attendanceAuditFlagsFlow(input);
}

const attendanceAuditFlagsPrompt = ai.definePrompt({
  name: 'attendanceAuditFlagsPrompt',
  input: {schema: AttendanceAuditFlagsInputSchema},
  output: {schema: AttendanceAuditFlagsOutputSchema},
  prompt: `You are an expert in identifying anomalies in employee attendance records.

  Analyze the provided attendance records and compare them against the expected attendance.
  Flag any records that appear unusual or inconsistent.  An example of inconsistent is when an employee is present in the expected attendance, but doesn't have a corresponding record.

  Consider the following factors when flagging records:
  - Missing sign-in or sign-out timestamps.
  - Unexpected absences.
  - Attendance status discrepancies.

  Provide a clear reason for each flag, and the severity for the flag.  If there are no flags, return an empty array.

  The current date is {{formatDate date=now}}.

  Here are the attendance records:
  {{#each attendanceRecords}}
  - Employee ID: {{employeeId}}, Date: {{date}}, Sign-In: {{signInTimestamp}}, Sign-Out: {{signOutTimestamp}}, Status: {{status}}
  {{/each}}

  Here is the expected attendance:
  {{#each expectedAttendance}}
  - Employee ID: {{employeeId}}, Date: {{date}}
  {{/each}}`,
  // Add a helper function to format the current date
  templateHelpers: {
    formatDate: function(options: {date: Date}) {
      const date = new Date();
      return date.toLocaleDateString();
    },
  },
});

const attendanceAuditFlagsFlow = ai.defineFlow(
  {
    name: 'attendanceAuditFlagsFlow',
    inputSchema: AttendanceAuditFlagsInputSchema,
    outputSchema: AttendanceAuditFlagsOutputSchema,
  },
  async input => {
    const {
      output,
    } = await attendanceAuditFlagsPrompt(input);
    return output!;
  }
);

