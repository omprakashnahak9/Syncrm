import axios from 'axios';

const BLAND_AI_BASE_URL = 'https://api.bland.ai';

export interface BlandAICallRequest {
  phone_number: string;
  task: string;
  voice?: string;
  language?: string;
  model?: string;
  max_duration?: number;
  answered_by_enabled?: boolean;
  wait_for_greeting?: boolean;
  record?: boolean;
  amd?: boolean;
  interruption_threshold?: number;
  voice_settings?: {
    speed?: number;
    stability?: number;
    similarity_boost?: number;
  };
  webhook?: string;
  metadata?: Record<string, any>;
}

export interface BlandAICallResponse {
  call_id: string;
  status: string;
  message?: string;
}

export interface BlandAICallStatus {
  call_id: string;
  status: 'queued' | 'ringing' | 'in-progress' | 'completed' | 'failed' | 'cancelled';
  created_at: string;
  answered_by?: 'human' | 'voicemail' | 'machine';
  call_length?: number;
  recording_url?: string;
  summary?: string;
  transcript?: Array<{
    user: 'assistant' | 'human';
    text: string;
    timestamp: number;
  }>;
  analysis?: {
    call_successful: boolean;
    user_engaged: boolean;
    user_sentiment: 'positive' | 'neutral' | 'negative';
    call_summary: string;
    next_steps?: string[];
  };
}

class BlandAIClient {
  private apiKey: string;
  private baseURL: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.baseURL = BLAND_AI_BASE_URL;
  }

  private getHeaders() {
    return {
      'Authorization': this.apiKey,
      'Content-Type': 'application/json',
    };
  }

  async initiateCall(callRequest: BlandAICallRequest): Promise<BlandAICallResponse> {
    try {
      const response = await axios.post(
        `${this.baseURL}/v1/calls`,
        callRequest,
        { headers: this.getHeaders() }
      );

      return response.data;
    } catch (error) {
      console.error('Bland.ai call initiation error:', error);
      throw new Error(
        axios.isAxiosError(error) 
          ? error.response?.data?.message || 'Failed to initiate call'
          : 'Unknown error occurred'
      );
    }
  }

  async getCallStatus(callId: string): Promise<BlandAICallStatus> {
    try {
      const response = await axios.get(
        `${this.baseURL}/v1/calls/${callId}`,
        { headers: this.getHeaders() }
      );

      return response.data;
    } catch (error) {
      console.error('Bland.ai call status error:', error);
      throw new Error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Failed to get call status'
          : 'Unknown error occurred'
      );
    }
  }

  async getCalls(limit = 50, offset = 0): Promise<{ calls: BlandAICallStatus[] }> {
    try {
      const response = await axios.get(
        `${this.baseURL}/v1/calls?limit=${limit}&offset=${offset}`,
        { headers: this.getHeaders() }
      );

      return response.data;
    } catch (error) {
      console.error('Bland.ai get calls error:', error);
      throw new Error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Failed to get calls'
          : 'Unknown error occurred'
      );
    }
  }

  async cancelCall(callId: string): Promise<{ success: boolean }> {
    try {
      const response = await axios.post(
        `${this.baseURL}/v1/calls/${callId}/stop`,
        {},
        { headers: this.getHeaders() }
      );

      return response.data;
    } catch (error) {
      console.error('Bland.ai cancel call error:', error);
      throw new Error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Failed to cancel call'
          : 'Unknown error occurred'
      );
    }
  }
}

// Create singleton instance
const blandAI = new BlandAIClient(process.env.BLAND_AI_API_KEY || '');

export { blandAI };
export default BlandAIClient;