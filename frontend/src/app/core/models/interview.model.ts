export interface Interview {
  id: string;
  candidateId: string;
  candidateName: string;
  resumeId?: string;
  title: string;
  jobRole?: string;
  jobDescription?: string;
  type: InterviewType;
  status: InterviewStatus;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  durationMinutes?: number;
  technicalScore?: number;
  communicationScore?: number;
  confidenceScore?: number;
  problemSolvingScore?: number;
  overallScore?: number;
  recommendation?: string;
  feedback?: string;
  voiceEnabled: boolean;
  hasRecording?: boolean;
  recordingSizeBytes?: number;
  recordingDurationSeconds?: number;
  totalQuestions: number;
  answeredQuestions: number;
  rounds?: InterviewRound[];
  createdAt: string;
}

export type InterviewType = 'HR' | 'TECHNICAL' | 'CODING' | 'BEHAVIORAL' | 'FULL';
export type InterviewStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export interface InterviewRound {
  id: string;
  roundType: 'HR' | 'TECHNICAL' | 'CODING' | 'BEHAVIORAL';
  roundOrder: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
  roundScore?: number;
  roundSummary?: string;
  startedAt?: string;
  completedAt?: string;
  questionCount: number;
}

export interface Question {
  id: string;
  interviewId: string;
  roundId?: string;
  questionText: string;
  candidateAnswer?: string;
  aiEvaluation?: string;
  score?: number;
  questionOrder: number;
  type?: QuestionType;
  difficulty?: DifficultyLevel;
  topic?: string;
  category?: string;
  isAnswered?: boolean;
  isSkipped?: boolean;
  programmingLanguage?: string;
  codeExecutionResult?: string;
  testCasesPassed?: boolean;
  testCasesTotal?: number;
  testCasesPassed2?: number;
  starterCode?: string;
  isLast: boolean;
}

export type QuestionType = 'BEHAVIORAL' | 'TECHNICAL' | 'CODING' | 'HR' | 'SITUATIONAL';
export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';

export interface CreateInterviewRequest {
  title: string;
  type: InterviewType;
  jobRole?: string;
  jobDescription?: string;
  resumeId?: string;
  scheduledAt?: string;
  voiceEnabled?: boolean;
}

export interface SubmitAnswerRequest {
  answer?: string;
  voiceTranscript?: string;
  codeSubmission?: string;
  programmingLanguage?: string;
  answerDurationSeconds?: number;
  skipped?: boolean;
}

export interface CodeExecutionRequest {
  code: string;
  language: string;
  stdin?: string;
  questionId?: string;
}

export interface CodeExecutionResponse {
  success: boolean;
  output?: string;
  error?: string;
  executionTimeMs?: number;
  language: string;
  testCasesPassed: boolean;
  testCasesTotal: number;
  testCasesPassedCount: number;
  status: string;
}

export interface InterviewReport {
  id: string;
  interviewId?: string;
  candidateSummary?: string;
  resumeAnalysisSummary?: string;
  interviewSummary?: string;
  strengths?: string;
  areasForImprovement?: string;
  recommendation?: string;
  technicalScore?: number;
  communicationScore?: number;
  confidenceScore?: number;
  problemSolvingScore?: number;
  overallScore?: number;
  recommendationType?: string;
  generatedAt: string;
  totalQuestions?: number;
  answeredQuestions?: number;
  skippedQuestions?: number;
  completionStatus?: 'COMPLETE' | 'PARTIAL' | 'INCOMPLETE';
  pdfAvailable?: boolean;
}
