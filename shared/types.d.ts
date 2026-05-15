export interface Feedback {
    id: string;
    content: string;
    userId?: string;
    email?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface FeedbackAnalysis {
    id: string;
    feedbackId: string;
    summary: string;
    sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
    tags: string[];
    priority: 'low' | 'medium' | 'high' | 'critical';
    recommendedAction: string;
    confidence: number;
    createdAt: Date;
}
export interface CreateFeedbackRequest {
    content: string;
    userId?: string;
    email?: string;
}
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    timestamp: string;
}
//# sourceMappingURL=types.d.ts.map