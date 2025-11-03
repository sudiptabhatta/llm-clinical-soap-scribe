import axios from '../config/axiosInstance';
import { SoapNote, SoapInput } from '../types/ClinicalNoteTypes';

export const soapGenerationService = async ({transcript, model_id}: SoapInput, header_token: string): Promise<SoapNote> => {
    try {
        const response = await axios.post('/api/soap/generate-note', {
            transcript,
            model_id
        },
        {
          headers: {
            Authorization: `Bearer ${header_token}`,
          },
        });
        return response.data;
    } catch(error) {
        throw error;
    }
}