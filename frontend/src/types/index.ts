// Event Request - for submitting events
export interface EventRequest {
    eventId: string;
    eventTime: string; // ISO format
    machineId: string;
    factoryId?: string;
    lineId?: string;
    durationMs: number;
    defectCount: number;
}

// Rejection Detail - returned when an event is rejected
export interface RejectionDetail {
    eventId: string;
    reason: string;
}

// Batch Ingest Response - response from POST /events/batch
export interface BatchIngestResponse {
    accepted: number;
    deduped: number;
    updated: number;
    rejected: number;
    rejections: RejectionDetail[];
}

// Stats Response - from GET /stats
export interface StatsResponse {
    machineId: string;
    start: string;
    end: string;
    eventsCount: number;
    defectsCount: number;
    avgDefectRate: number;
    status: 'Healthy' | 'Warning';
}

// Top Defect Line Response - from GET /stats/top-defect-lines
export interface TopDefectLineResponse {
    lineId: string;
    totalDefects: number;
    eventCount: number;
    defectsPercent: number;
}
