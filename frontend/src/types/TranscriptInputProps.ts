export interface TranscriptInputProps {
    transcript: string;
    model: string;
    isLoading: boolean;
    setTranscript: (value: string) => void;
    setModel: (value: string) => void;
    handleSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}