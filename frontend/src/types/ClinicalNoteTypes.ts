export interface SoapNote {
  _id: string;
  Subjective: string;
  Objective: string;
  Assessment: string;
  Plan: string;
  approved: boolean; // represents current state of the note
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
  onSave?: (section: string, newContent: string) => void;
}

export interface SoapDisplayProps {
    soapNote: SoapNote;
    setSoapNote: (note: SoapNote) => void;
    enableTyping?: boolean;
}

export interface SoapNoteSummary {
  _id: string;
  Subjective: string;
}

export interface SidebarProps {
  notes: SoapNoteSummary[];
  isLoading: boolean;
  handleNewNote: () => void;
  onNoteSelect: (_id: string) => void;
}


export type SoapSection = "Subjective" | "Objective" | "Assessment" | "Plan";
export interface UpdateSoapSectionParams {
  _id: string;          
  section: SoapSection; 
  content: string;
}

export interface UpdateSoapApprovalParams {
  _id: string;
  approved?: boolean; // only included when updating approval status that's why optional
}

// Update the service function to handle both types
export type UpdateSoapParams = UpdateSoapSectionParams | UpdateSoapApprovalParams;