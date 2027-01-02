export type DashboardDocument = {
    id: number;
    title: string;
    status: 'pending' | 'processing' | 'ready' | 'failed';
    chunkCount: number;
    fileSize: number;
    createdAt: string;
};

export type DashboardUsage = {
    id: number;
    operation: string;
    model: string;
    totalTokens: number;
    cost: number;
    createdAt: string;
};

export type DailyStat = {
    day: string;
    queries: number;
    tokens: number;
    cost: number;
};

export type DashboardStats = {
    documents: {
        total: number;
        ready: number;
        processing: number;
        failed: number;
    };
    chunks: number;
    storageBytes: number;
    queries: number;
    cacheHitRate: number;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    embeddingCalls: number;
    totalCost: number;
    daily: DailyStat[];
    recentDocuments: DashboardDocument[];
    recentUsage: DashboardUsage[];
};
