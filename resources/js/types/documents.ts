export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed';

export type DocumentItem = {
    id: number;
    title: string;
    status: DocumentStatus;
    failureReason: string | null;
    chunkCount: number;
    fileSize: number;
    createdAt: string;
};

export type SearchSource = {
    title: string;
};

export type SearchAnswer = {
    answer: string | null;
    source: 'cache' | 'documents' | 'mcp' | null;
    sources: SearchSource[];
};
