


export interface SurveyQuestion {
  question: string;
  options: string[];
}

export interface Campaign {
  id: string;
  name: string;
  advertiserId: string;
  startDate: string;
  endDate: string;
  budget: number;
  status: 'active' | 'paused' | 'completed' | 'draft' | 'pending_approval' | 'rejected';
  mediaUrl: string;
  mediaType: 'image' | 'video';
  duration: number;
  category?: 'kid_friendly' | 'general' | 'informative' | 'educational' | 'entertainment';
  qrCodeUrl?: string;
  voucherId?: string;
  points?: number;
  survey?: SurveyQuestion[];
}
