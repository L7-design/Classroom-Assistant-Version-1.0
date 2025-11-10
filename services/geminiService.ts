
import { FunctionDeclaration, Type } from '@google/genai';

export const functionDeclarations: FunctionDeclaration[] = [
  {
    name: 'getUpcomingAssignments',
    description: 'Get a list of upcoming assignments for a specific course or all courses.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        course: {
          type: Type.STRING,
          description: 'The name of the course to get assignments for. If not specified, returns assignments for all courses.',
        },
      },
    },
  },
  {
    name: 'getLastClassSummary',
    description: 'Get a summary of what was covered in the most recent class session for a specific course.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        course: {
          type: Type.STRING,
          description: 'The name of the course for the summary. If not specified, it will ask the user for a course name.',
        },
      },
      required: ['course'],
    },
  },
];
