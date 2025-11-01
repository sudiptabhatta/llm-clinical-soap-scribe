import axios from '../config/axiosInstance';
import { SoapNote, SoapInput } from '../types/ClinicalNoteTypes';

export const generateSoapNote = async ({transcript, model_id}: SoapInput, header_token: string): Promise<SoapNote> => {
    try {
        const response = await axios.post('/api/note/generate-soap', {
            transcript,
            model_id
        },
        {
        headers: {
          Authorization: `Bearer ${header_token}`,
        },
      });

        return response.data
    } catch(error) {
        console.error("SOAP Note generation failed:", error);
        throw error;
    }
}