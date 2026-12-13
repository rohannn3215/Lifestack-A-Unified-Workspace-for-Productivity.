export type UserRole = 'OWNER' | 'USER';
export type AuthProvider = 'EMAIL' | 'GOOGLE';

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string;
  role?: UserRole;
  csrfToken?: string | null;
  accessToken?: string | null;
  expiresAt?: string | null;
}

export interface AdminUserItem {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider: AuthProvider;
  loginCount: number;
  lastLoginAt: string | null;
  createdAt: string;
  taskCount: number;
  completedTaskCount: number;
  jobApplicationCount: number;
  goalCount: number;
  technologyCount: number;
  codeFileCount: number;
}

export interface AdminActivityItem {
  id: string;
  userId: string;
  userEmail: string;
  userDisplayName: string;
  actionType: string;
  description: string;
  createdAt: string;
}

export interface AdminOverview {
  totalUsers: number;
  activeTodayCount: number;
  totalLogins: number;
  users: AdminUserItem[];
  recentActivities: AdminActivityItem[];
}

export interface CsrfPayload {
  token: string;
  headerName: string;
}

export type TaskStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  taskDate: string;
  status: TaskStatus;
  priority: TaskPriority;
  isDaily?: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  celebration?: TaskCelebration | null;
}

export interface TaskSummary {
  totalTasks: number;
  plannedTasks: number;
  completedTasks: number;
  pendingTasks: number;
  cancelledTasks: number;
  completionPercentage: number;
}

export interface TaskListResponse {
  tasks: TaskItem[];
  summary: TaskSummary;
}

export type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface MilestoneItem {
  id: string;
  goalId: string;
  title: string;
  weight: number;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GoalItem {
  id: string;
  title: string;
  description: string | null;
  targetDate: string | null;
  status: GoalStatus;
  progressPercentage: number;
  completedWeight: number;
  totalWeight: number;
  totalMilestones: number;
  completedMilestones: number;
  milestones: MilestoneItem[];
  createdAt: string;
  updatedAt: string;
}

export type TechnologyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type TopicStatus = 'PENDING' | 'COMPLETED';

export interface TopicItem {
  id: string;
  technologyId: string;
  title: string;
  status: TopicStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TechnologyItem {
  id: string;
  name: string;
  category: string;
  level: TechnologyLevel;
  totalTopics: number;
  completedTopics: number;
  remainingTopics: number;
  progressPercentage: number;
  topics: TopicItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LearningOverview {
  totalTechnologies: number;
  totalTopics: number;
  completedTopics: number;
  remainingTopics: number;
  overallProgressPercentage: number;
  technologies: TechnologyItem[];
}

export type CodeNodeType = 'FOLDER' | 'FILE';

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface CodeNode {
  id: string;
  parentId: string | null;
  name: string;
  type: CodeNodeType;
  language: string | null;
  sizeBytes: number;
  githubUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CodeFileDetail extends CodeNode {
  content: string | null;
  breadcrumbs: BreadcrumbItem[];
}

export interface CodeBrowserResponse {
  currentFolderId: string | null;
  currentFolderName: string | null;
  breadcrumbs: BreadcrumbItem[];
  items: CodeNode[];
  recentFiles: CodeNode[];
}

export interface DailyProductivity {
  date: string;
  dayLabel: string;
  plannedTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionPercentage: number;
}

export interface WeeklyGoalProgress {
  id: string;
  title: string;
  status: GoalStatus;
  targetDate: string | null;
  progressPercentage: number;
  completedMilestones: number;
  totalMilestones: number;
}

export interface WeeklyTechnologyStudied {
  id: string;
  name: string;
  category: string;
  completedTopicsInWeek: number;
  progressPercentage: number;
}

export interface WeeklyTopicCompleted {
  id: string;
  technologyId: string;
  technologyName: string;
  title: string;
  completedAt: string;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  totalPlannedTasks: number;
  completedTasks: number;
  pendingTasks: number;
  cancelledTasks: number;
  weeklyCompletionPercentage: number;
  dailyBreakdown: DailyProductivity[];
  goalsProgressed: WeeklyGoalProgress[];
  technologiesStudied: WeeklyTechnologyStudied[];
  completedTopics: WeeklyTopicCompleted[];
  weeklyAchievements: string[];
}

export interface StreakDay {
  date: string;
  totalCount: number;
  completedCount: number;
  level: number;
}

export interface StreakPeriod {
  days: number;
  startDate: string;
  endDate: string;
}

export interface StreakSummary {
  currentStreakDays: number;
  maxStreakDays: number;
  maxStreakStart: string | null;
  maxStreakEnd: string | null;
  totalActiveDays: number;
  calendarDays: StreakDay[];
  streakHistory: StreakPeriod[];
}

export interface DashboardOverview {
  userEmail: string;
  displayName: string;
  currentDate: string;
  todaySummary: TaskSummary;
  todayTasks: TaskItem[];
  activeGoals: GoalItem[];
  learningOverview: LearningOverview;
  recentCodeFiles: CodeNode[];
  weeklySummary: WeeklyReport;
  streakSummary: StreakSummary;
}

export type BadgeType = 'WEEKLY_GOLD' | 'MONTHLY_PLATINUM';

export interface EarnedBadge {
  id: string;
  badgeType: BadgeType;
  periodKey: string;
  title: string;
  subtitle: string | null;
  earnedAt: string;
}

export interface BadgeProgress {
  periodKey: string;
  label: string;
  plannedTasks: number;
  completedTasks: number;
  remainingTasks: number;
  earned: boolean;
  periodEnded: boolean;
}

export interface BadgesOverview {
  totalGoldenBadges: number;
  totalPlatinumBadges: number;
  weeklyProgress: BadgeProgress;
  monthlyProgress: BadgeProgress;
  badges: EarnedBadge[];
}

export interface TaskCelebration {
  dayCompleted: boolean;
  currentStreakDays: number;
  newlyEarnedBadges: EarnedBadge[];
  completedDate?: string;
}

export type JobPlatform =
  | 'GMAIL'
  | 'LINKEDIN'
  | 'NAUKARI'
  | 'COMPANY_CAREER'
  | 'INDEED'
  | 'UNSTOP'
  | 'WELLFOUND'
  | 'BUILT_IN';

export interface JobApplicationItem {
  id: string;
  companyName: string;
  appliedOn: JobPlatform;
  appliedDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplicationListResponse {
  applications: JobApplicationItem[];
  totalCount: number;
  todayCount: number;
}

export interface BackupStatus {
  enabled: boolean;
  targetDatabase: string;
  status: string;
  lastSyncAt: string | null;
  lastSyncedRows: number;
  lastError: string | null;
}
