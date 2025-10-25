import { SoapNote } from "./SoapNote";

export interface SoapDisplayProps {
    soapNote: SoapNote;
    handleNewNote: () => void;
}