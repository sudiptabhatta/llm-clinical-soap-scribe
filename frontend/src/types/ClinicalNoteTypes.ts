export interface SoapNote {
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
}

