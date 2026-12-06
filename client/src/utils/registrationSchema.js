import { z } from 'zod';

/**
 * SRIJAN 2026 - REGISTRATION VALIDATION SCHEMA (ZOD)
 */

const phoneRegex = /^[6-9]\d{9}$/;

export const participantSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Full name must be at least 2 characters.' })
    .max(80, { message: 'Name cannot exceed 80 characters.' })
    .trim(),
  email: z
    .string()
    .min(1, { message: 'Email address is required.' })
    .email({ message: 'Please enter a valid email address.' })
    .toLowerCase()
    .trim(),
  phone: z
    .string()
    .min(1, { message: 'Mobile number is required.' })
    .regex(phoneRegex, { message: 'Enter a valid 10-digit mobile number (starts with 6-9).' })
    .trim(),
  department: z
    .string()
    .min(1, { message: 'Department is required.' })
    .trim(),
  year: z
    .enum(['FY', 'SY', 'TY', 'Final Y'], {
      errorMap: () => ({ message: 'Please select your year.' }),
    }),
});

/**
 * Builds the complete registration schema dynamically based on event config and team size
 */
export function buildRegistrationSchema(eventConfig, currentTeamSize = 1) {
  const maxSlots = eventConfig?.maxTeamSize || 1;
  const minSlots = eventConfig?.minTeamSize || 1;
  const isTeamSubmission = maxSlots > 1 && currentTeamSize > 1;

  let baseSchema = z.object({
    eventId: z.string().min(1, 'Event is required.'),
    eventCode: z.string().min(1, 'Event code is required.'),
    teamSize: z
      .number()
      .min(minSlots, `Minimum team size is ${minSlots} participant(s).`)
      .max(maxSlots, `Maximum team size is ${maxSlots} participants.`)
      .optional(),
    leader: participantSchema,
  });

  if (isTeamSubmission) {
    baseSchema = baseSchema.extend({
      teamName: z
        .string()
        .min(2, { message: 'Team name must be at least 2 characters.' })
        .max(50, { message: 'Team name cannot exceed 50 characters.' })
        .trim(),
      members: z.array(participantSchema).length(
        Math.max(0, currentTeamSize - 1),
        `Please fill details for all ${currentTeamSize} participants.`
      ),
    });
  } else {
    baseSchema = baseSchema.extend({
      teamName: z.string().optional(),
      members: z.array(z.any()).optional(),
    });
  }

  return baseSchema.superRefine((data, ctx) => {
    if (isTeamSubmission && data.members && data.members.length > 0) {
      const allEmails = [data.leader.email, ...data.members.map((m) => m.email)].filter(Boolean);
      const emailSet = new Set(allEmails);
      if (emailSet.size !== allEmails.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'All participants in a team must have unique email addresses.',
          path: ['members'],
        });
      }

      const allPhones = [data.leader.phone, ...data.members.map((m) => m.phone)].filter(Boolean);
      const phoneSet = new Set(allPhones);
      if (phoneSet.size !== allPhones.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'All participants in a team must have unique mobile numbers.',
          path: ['members'],
        });
      }
    }
  });
}
