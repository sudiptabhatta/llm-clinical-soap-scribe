export interface NotesOverTimePoint {
  date: string;
  count: number;
}

export interface ModelUsagePoint {
  model_id: string;
  count: number;
}

export interface ApprovalByModel {
  model_id: string;
  total: number;
  approved: number;
  unapproved: number;
  rate: number;
}

export interface ApprovalRate {
  overall: {
    total: number;
    approved: number;
    unapproved: number;
    rate: number;
  };
  byModel: ApprovalByModel[];
}

export interface ResponseTimeByModel {
  model_id: string;
  avgMs: number;
  minMs: number;
  maxMs: number;
  count: number;
}

export interface LengthBucket {
  label: string;
  count: number;
}

export interface TranscriptVsNotePoint {
  transcriptLength: number;
  noteLength: number;
}

export interface TermFrequency {
  term: string;
  count: number;
}

export interface SectionWordFrequency {
  Subjective: TermFrequency[];
  Objective: TermFrequency[];
  Assessment: TermFrequency[];
  Plan: TermFrequency[];
}

export interface AnalyticsData {
  notesOverTime: NotesOverTimePoint[];
  modelUsage: ModelUsagePoint[];
  approvalRate: ApprovalRate;
  responseTimeByModel: ResponseTimeByModel[];
  transcriptLengthDistribution: LengthBucket[];
  transcriptVsNoteLength: TranscriptVsNotePoint[];
  conditionTreatmentFrequency: TermFrequency[];
  sectionWordFrequency: SectionWordFrequency;
}
