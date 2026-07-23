import { PerformanceGoal } from '@/types/performance';

export const samplePerformanceGoals: PerformanceGoal[] = [
  {
    id: 'goal-001',
    employeeId: 'emp-001',
    title: 'Complete school facility assessment',
    description: 'Successfully complete facility assessments for 15 target schools by end of Q2',
    goalType: 'Activity-Based',
    linkedActivities: ['act-001'],
    weight: 30,
    targetValue: 15,
    unitOfMeasure: 'schools',
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    status: 'Completed',
    progress: 100,
    createdDate: '2024-01-10',
    lastUpdatedDate: '2024-07-20',
    supervisorFeedback: 'Excellent execution. Assessments were thorough and well-documented.',
    rating: 5,
  },
  {
    id: 'goal-002',
    employeeId: 'emp-002',
    title: 'Oversee school infrastructure rehabilitation',
    description: 'Manage and oversee the rehabilitation of 15 schools according to specifications',
    goalType: 'Activity-Based',
    linkedActivities: ['act-002'],
    weight: 40,
    targetValue: 15,
    unitOfMeasure: 'schools',
    startDate: '2024-04-01',
    endDate: '2024-12-31',
    status: 'In Progress',
    progress: 25,
    createdDate: '2024-03-15',
    lastUpdatedDate: '2024-07-22',
    supervisorFeedback: 'Work is progressing well. Monitor material supply chain.',
  },
  {
    id: 'goal-003',
    employeeId: 'emp-003',
    title: 'Develop and deliver teacher training curriculum',
    description: 'Create comprehensive curriculum and deliver training to 150 teachers',
    goalType: 'Activity-Based',
    linkedActivities: ['act-003', 'act-004'],
    weight: 35,
    targetValue: 150,
    unitOfMeasure: 'teachers trained',
    startDate: '2024-02-01',
    endDate: '2024-09-30',
    status: 'In Progress',
    progress: 70,
    createdDate: '2024-01-20',
    lastUpdatedDate: '2024-07-22',
    supervisorFeedback: 'Very good progress. Curriculum quality is excellent.',
    rating: 4,
  },
  {
    id: 'goal-004',
    employeeId: 'emp-004',
    title: 'Establish community PTAs',
    description: 'Mobilize communities and establish functional PTAs in 15 schools',
    goalType: 'Activity-Based',
    linkedActivities: ['act-005'],
    weight: 25,
    targetValue: 15,
    unitOfMeasure: 'PTAs',
    startDate: '2024-03-01',
    endDate: '2024-08-31',
    status: 'In Progress',
    progress: 50,
    createdDate: '2024-02-25',
    lastUpdatedDate: '2024-07-21',
  },
  {
    id: 'goal-005',
    employeeId: 'emp-005',
    title: 'Equipment procurement and installation',
    description: 'Procure medical equipment and oversee installation in 25 health facilities',
    goalType: 'Activity-Based',
    linkedActivities: ['act-006'],
    weight: 45,
    targetValue: 25,
    unitOfMeasure: 'health facilities',
    startDate: '2024-04-01',
    endDate: '2024-10-31',
    status: 'In Progress',
    progress: 60,
    createdDate: '2024-03-20',
    lastUpdatedDate: '2024-07-19',
    supervisorFeedback: 'On track. Quality of installations is good.',
  },
  {
    id: 'goal-006',
    employeeId: 'emp-001',
    title: 'Improve reporting timeliness',
    description: 'Submit all program reports by deadline with zero errors',
    goalType: 'Behavioral',
    linkedActivities: [],
    weight: 20,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'In Progress',
    progress: 85,
    createdDate: '2024-01-05',
    lastUpdatedDate: '2024-07-22',
    supervisorFeedback: 'Very good. Reports are timely and accurate.',
    rating: 4,
  },
  {
    id: 'goal-007',
    employeeId: 'emp-002',
    title: 'Team leadership and mentoring',
    description: 'Mentor junior staff and provide effective team leadership',
    goalType: 'Behavioral',
    linkedActivities: [],
    weight: 20,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'In Progress',
    progress: 75,
    createdDate: '2024-01-10',
    lastUpdatedDate: '2024-07-15',
    supervisorFeedback: 'Good mentoring. Team morale is positive.',
    rating: 4,
  },
  {
    id: 'goal-008',
    employeeId: 'emp-003',
    title: 'Advanced training course completion',
    description: 'Complete online certification in advanced training methodology',
    goalType: 'Development',
    linkedActivities: [],
    weight: 15,
    startDate: '2024-06-01',
    endDate: '2024-10-31',
    status: 'In Progress',
    progress: 45,
    createdDate: '2024-05-20',
    lastUpdatedDate: '2024-07-20',
  },
  {
    id: 'goal-009',
    employeeId: 'emp-004',
    title: 'Community engagement improvement',
    description: 'Increase community participation from 40% to 80% in program activities',
    goalType: 'SMART',
    linkedActivities: ['act-005'],
    weight: 30,
    targetValue: 80,
    unitOfMeasure: 'percent participation',
    startDate: '2024-03-01',
    endDate: '2024-12-31',
    status: 'In Progress',
    progress: 55,
    createdDate: '2024-02-28',
    lastUpdatedDate: '2024-07-21',
  },
  {
    id: 'goal-010',
    employeeId: 'emp-005',
    title: 'Budget management and reporting',
    description: 'Maintain accurate budget tracking and variance reporting',
    goalType: 'SMART',
    linkedActivities: [],
    weight: 25,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'In Progress',
    progress: 90,
    createdDate: '2024-01-05',
    lastUpdatedDate: '2024-07-20',
    supervisorFeedback: 'Excellent budget management. Very detailed reporting.',
    rating: 5,
  },
];

export const getGoalsByEmployee = (employeeId: string): PerformanceGoal[] => {
  return samplePerformanceGoals.filter((g) => g.employeeId === employeeId);
};

export const getGoalsByLinkedActivity = (activityId: string): PerformanceGoal[] => {
  return samplePerformanceGoals.filter((g) => g.linkedActivities.includes(activityId));
};

export const getInProgressGoals = (): PerformanceGoal[] => {
  return samplePerformanceGoals.filter((g) => g.status === 'In Progress');
};

export const getCompletedGoals = (): PerformanceGoal[] => {
  return samplePerformanceGoals.filter((g) => g.status === 'Completed');
};

export const getOverallOrgPerformance = (): number => {
  const totalGoals = samplePerformanceGoals.length;
  const avgProgress = samplePerformanceGoals.reduce((sum, g) => sum + g.progress, 0) / totalGoals;
  return Math.round(avgProgress);
};

export const getEmployeePerformanceRating = (employeeId: string): { rating: number; goals: number } => {
  const employeeGoals = getGoalsByEmployee(employeeId);
  const ratedGoals = employeeGoals.filter((g) => g.rating !== undefined);
  const avgRating =
    ratedGoals.length > 0
      ? ratedGoals.reduce((sum, g) => sum + (g.rating || 0), 0) / ratedGoals.length
      : 0;
  return {
    rating: Math.round(avgRating * 10) / 10,
    goals: employeeGoals.length,
  };
};
