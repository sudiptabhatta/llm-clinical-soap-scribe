import axios from "../config/axiosInstance";
import {
  AnalyticsData,
  NotesOverTimePoint,
  ModelUsagePoint,
  ApprovalRate,
  ResponseTimeByModel,
  LengthBucket,
  TranscriptVsNotePoint,
  TermFrequency,
  SectionWordFrequency,
} from "../types/AnalyticsTypes";

// Fetches all dashboard analytics in parallel, scoped to the logged-in user.
export const analyticsService = async (
  header_token: string
): Promise<AnalyticsData> => {
  const headers = { Authorization: `Bearer ${header_token}` };

  try {
    const [
      notesOverTime,
      modelUsage,
      approvalRate,
      responseTimeByModel,
      transcriptLengthDistribution,
      transcriptVsNoteLength,
      conditionTreatmentFrequency,
      sectionWordFrequency,
    ] = await Promise.all([
      axios.get<NotesOverTimePoint[]>("/api/analytics/notes-over-time", { headers }),
      axios.get<ModelUsagePoint[]>("/api/analytics/model-usage", { headers }),
      axios.get<ApprovalRate>("/api/analytics/approval-rate", { headers }),
      axios.get<ResponseTimeByModel[]>("/api/analytics/response-time-by-model", { headers }),
      axios.get<LengthBucket[]>("/api/analytics/transcript-length-distribution", { headers }),
      axios.get<TranscriptVsNotePoint[]>("/api/analytics/transcript-vs-note-length", { headers }),
      axios.get<TermFrequency[]>("/api/analytics/condition-treatment-frequency", { headers }),
      axios.get<SectionWordFrequency>("/api/analytics/section-word-frequency", { headers }),
    ]);

    return {
      notesOverTime: notesOverTime.data,
      modelUsage: modelUsage.data,
      approvalRate: approvalRate.data,
      responseTimeByModel: responseTimeByModel.data,
      transcriptLengthDistribution: transcriptLengthDistribution.data,
      transcriptVsNoteLength: transcriptVsNoteLength.data,
      conditionTreatmentFrequency: conditionTreatmentFrequency.data,
      sectionWordFrequency: sectionWordFrequency.data,
    };
  } catch (error) {
    throw error;
  }
};
