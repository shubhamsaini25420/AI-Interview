export interface Resume {
  id: string;
  candidateId: string;
  originalFileName: string;
  fileType: string;
  fileSize: number;
  summary?: string;
  skills?: string[];
  technologies?: string[];
  strengths?: string[];
  weaknesses?: string[];
  experience?: string;
  projects?: string;
  yearsOfExperience?: number;
  currentRole?: string;
  educationLevel?: string;
  aiAnalysis?: string;
  status: ResumeStatus;
  uploadedAt: string;
  analyzedAt?: string;
}

export type ResumeStatus = 'PENDING' | 'ANALYZING' | 'ANALYZED' | 'FAILED';
