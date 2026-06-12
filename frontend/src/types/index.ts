// Enums
export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

export enum QuizDifficulty {
  EASY = "EASY",
  MEDIUM = "MEDIUM",
  HARD = "HARD",
}

export enum QuestionType {
  SINGLE_CHOICE = "SINGLE_CHOICE",
  MULTI_SELECT = "MULTI_SELECT",
  TRUE_FALSE = "TRUE_FALSE",
}

export enum AttemptStatus {
  COMPLETED = "COMPLETED",
  TIMEOUT = "TIMEOUT",
}

export enum BadgeType {
  BEGINNER = "beginner",
  EXPLORER = "explorer",
  EXPERT = "expert",
  CHAMPION = "champion",
}

// Request Bodies (DTOs)
export interface RegisterUserDto {
  username: string;
  email: string;
  password: string;
}

export interface LoginUserDto {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RefreshTokenDto {
  token: string;
}

export interface ResendVerificationDto {
  email: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

export interface UpdateProfileDto {
  username?: string;
  email?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface OptionDto {
  optionText: string;
  displayOrder: number;
  isCorrect?: boolean;
}

export interface QuestionDto {
  questionText: string;
  questionImage?: string;
  questionType: QuestionType;
  points: number;
  options: OptionDto[];
}

export interface CreateQuizDto {
  title: string;
  description?: string;
  categoryId: number;
  difficulty: QuizDifficulty;
  timeLimitMinutes: number;
  questions: QuestionDto[];
}

export interface UpdateQuizDto {
  title?: string;
  description?: string;
  categoryId?: number;
  difficulty?: QuizDifficulty;
  timeLimitMinutes?: number;
  questions?: QuestionDto[];
}

export interface QuizAnswer {
  questionId: number;
  selectedOptionIds: number[];
}

export interface SubmitQuizDto {
  answers: QuizAnswer[];
  timeTakenSeconds: number;
}

// Response Types
export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  profileImage?: string | null;
  totalPoints?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}

export interface MessageResponse {
  message: string;
}

export interface QuizResponse {
  id: number;
  title: string;
  description: string;
  difficulty: QuizDifficulty;
  timeLimitMinutes: number;
  isPublished: boolean;
  category?: Category;
  createdAt?: string;
  questionCount?: number;
  createdBy?: {
    id: number;
    username: string;
    email: string;
  };
}

export interface QuizResponseWithQuestions extends QuizResponse {
  questions: QuestionResponse[];
}

export interface QuestionResponse {
  id?: number;
  questionText: string;
  questionType: QuestionType;
  questionImage?: string | null;
  points: number;
  options: OptionResponse[];
}

export interface OptionResponse {
  id?: number;
  optionText: string;
  optionImage?: string | null;
  displayOrder: number;
  isCorrect?: boolean;
}

export interface QuestionOptionForQuizTaking {
  id: number;
  optionText: string | null;
  optionImage: string | null;
  displayOrder: number;
}

export interface QuestionForQuizTaking {
  id: number;
  questionText: string;
  questionImage: string | null;
  questionType: QuestionType;
  options: QuestionOptionForQuizTaking[];
}

export interface StartQuizResponse {
  quiz: Omit<QuizResponse, "isPublished">;
  questions: QuestionForQuizTaking[];
  startTime: string | Date;
}

export interface SubmitQuizResponse {
  attemptId: number;
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  score: number;
  feedback: string;
  timeTakenSeconds: number;
}

export interface UserStats {
  totalQuizzesTaken: number;
  totalQuizzesPassed: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
}

export interface CategoryPerformance {
  category: string;
  averagePercentage: number;
  totalAttempts: number;
}

export interface QuizLeaderboardEntry {
  rank: number;
  username: string;
  userId: number;
  score: number;
  percentage: number;
  timeTakenSeconds: number;
  completedAt: Date;
}

export interface GlobalLeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  totalPoints: number;
  quizzesCompleted: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalQuizzes: number;
  totalAttempts: number;
}
