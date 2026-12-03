import {z} from 'zod';

// Presentation preferences never grant access or change financial calculations.
export const experienceSchema=z.object({
  mode:z.enum(['simple','detailed']).default('simple'),
  technology:z.enum(['unspecified','starting','comfortable']).default('unspecified'),
  finance:z.enum(['unspecified','starting','comfortable']).default('unspecified'),
  education:z.enum(['unspecified','fundamental','medio','tecnico','superior','other']).default('unspecified'),
  guidance:z.enum(['new','dismissed','completed']).default('new'),
});
export type Experience=z.infer<typeof experienceSchema>;
export const defaultExperience=():Experience=>experienceSchema.parse({});
export const readExperience=(value:unknown):Experience=>experienceSchema.parse(value??{});
