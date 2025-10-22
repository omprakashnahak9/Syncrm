export interface AICall {
  id: string;
  blandCallId: string;
  phoneNumber: string;
  task?: string;
  status: string;
  answeredBy?: string;
  callLength?: number;
  recordingUrl?: string;
  summary?: string;
  transcript?: any;
  analysis?: {
    sentiment?: string;
    keyPoints?: string[];
    actionItems?: string[];
    callQuality?: string;
    customerInterest?: string;
    nextSteps?: string[];
  };
  callSuccessful?: boolean;
  userEngaged?: boolean;
  userSentiment?: string;
  nextSteps?: string[];
  createdAt: string;
  completedAt?: string;
}
