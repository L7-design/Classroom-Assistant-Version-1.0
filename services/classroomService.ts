
// This is a mock service to simulate fetching data from Google Classroom.
// In a real application, this would make API calls to the Google Classroom API.

const mockAssignments = {
  'Math': [
    { title: 'Algebra II Worksheet', dueDate: 'Tomorrow' },
    { title: 'Geometry Proofs', dueDate: 'Friday' },
  ],
  'History': [
    { title: 'Civil War Essay Outline', dueDate: 'Thursday' },
  ],
  'Science': [
    { title: 'Lab Report: Photosynthesis', dueDate: 'Next Monday' },
    { title: 'Read Chapter 5', dueDate: 'Next Wednesday' },
  ],
};

const mockSummaries = {
  'Math': 'We covered quadratic equations and practiced factoring trinomials. The homework is the Algebra II worksheet.',
  'History': 'We discussed the major causes leading up to the Civil War, focusing on economic and social differences between the North and South.',
  'Science': 'We started our unit on botany and conducted the initial phase of the photosynthesis lab. Remember to record your observations.',
};

export const getUpcomingAssignments = async (course?: string) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  if (course) {
    const courseName = Object.keys(mockAssignments).find(key => key.toLowerCase() === course.toLowerCase());
    if (courseName) {
      return { assignments: mockAssignments[courseName as keyof typeof mockAssignments] };
    } else {
      return { error: `I couldn't find a course named "${course}".` };
    }
  }
  
  const allAssignments = Object.entries(mockAssignments).map(([courseName, assignments]) => ({
    course: courseName,
    assignments,
  }));
  return { allAssignments };
};

export const getLastClassSummary = async (course?: string) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  if (!course) {
      return { error: "Please specify which course you'd like a summary for." };
  }
  
  const courseName = Object.keys(mockSummaries).find(key => key.toLowerCase() === course.toLowerCase());

  if (courseName) {
    return { summary: mockSummaries[courseName as keyof typeof mockSummaries] };
  } else {
    return { error: `I couldn't find a summary for a course named "${course}". Available courses are Math, History, and Science.` };
  }
};
