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

  private validateApiKey() {
    if (!this.apiKey || this.apiKey.trim() === '') {
      throw new Error('BLAND_AI_API_KEY is not configured. Please set it in your environment variables.');
    }
  }

  async initiateCall(callRequest: BlandAICallRequest): Promise<BlandAICallResponse> {
    this.validateApiKey();
    
    try {
      console.log('Initiating Bland.ai call to:', callRequest.phone_number);
      console.log('API Key configured:', !!this.apiKey);
      console.log('Webhook URL:', callRequest.webhook || 'Not configured');
      
      const response = await axios.post(
        `${this.baseURL}/v1/calls`,
        callRequest,
        { headers: this.getHeaders() }
      );

      console.log('Bland.ai call initiated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Bland.ai call initiation error:', error);
      if (axios.isAxiosError(error)) {
        console.error('Response status:', error.response?.status);
        console.error('Response data:', error.response?.data);
        throw new Error(
          error.response?.data?.message || 
          error.response?.data?.error ||
          `Failed to initiate call: ${error.message}`
        );
      }
      throw new Error('Unknown error occurred while initiating call');
    }
  }

  async getCallStatus(callId: string): Promise<BlandAICallStatus> {
    this.validateApiKey();
    
    try {
      const response = await axios.get(
        `${this.baseURL}/v1/calls/${callId}`,
        { headers: this.getHeaders() }
      );

      return response.data;
    } catch (error) {
      console.error('Bland.ai call status error:', error);
      if (axios.isAxiosError(error)) {
        console.error('Response status:', error.response?.status);
        console.error('Response data:', error.response?.data);
        throw new Error(
          error.response?.data?.message || 
          error.response?.data?.error ||
          'Failed to get call status'
        );
      }
      throw new Error('Unknown error occurred');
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

// Create singleton instance with validation
const apiKey = process.env.BLAND_AI_API_KEY || '';

if (!apiKey && process.env.NODE_ENV === 'production') {
  console.error('⚠️  BLAND_AI_API_KEY is not set in production environment!');
}

const blandAI = new BlandAIClient(apiKey);

export { blandAI };
export default BlandAIClient;