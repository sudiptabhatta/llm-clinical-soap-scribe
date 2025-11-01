import axios from '../config/fastapiAxiosInstance';
import { SoapNote, SoapInput } from '../types/ClinicalNoteTypes';

export const generateSoapNote = async ({transcript, model_id}: SoapInput): Promise<SoapNote> => {
    try {
        const response = await axios.post('/generate-soap/', {
            transcript,
            model_id
        });

        return response.data
    } catch(error) {
        console.error("SOAP Note generation failed:", error);
        throw error;
    }
}