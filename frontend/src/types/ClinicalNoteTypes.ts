export interface SoapNote {
  _id: string;
  Subjective: string;
  Objective: string;
  Assessment: string;
  Plan: string;
}

export interface TranscriptInputProps {
    transcript: string;
    model: string;
    isLoading: boolean;
    setTranscript: (value: string) => void;
    setModel: (value: string) => void;
    handleSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export interface SoapInput {
    transcript: string;
    model_id: string;
}

export interface SoapSectionProps {
  icon: string;
  color: 'indigo' | 'green' | 'purple' | 'orange';
  title: string;
  subtitle: string;
  content: string;
}

export interface SoapDisplayProps {
    soapNote: SoapNote;
    handleNewNote: () => void;
    enableTyping?: boolean;
}

export interface SoapNoteSummary {
  _id: string;
  Subjective: string;
}

export interface SidebarProps {
  notes: SoapNoteSummary[];
  isLoading: boolean;
  onNoteSelect: (_id: string) => void;
}