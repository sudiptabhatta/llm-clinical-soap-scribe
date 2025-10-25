import axios from 'axios';
import { SoapNote } from '../types/SoapNote';
import { SoapInput } from '../types/SoapInput';

export const generateSoapNote = async ({transcript, model_id}: SoapInput): Promise<SoapNote> => {
    try {
        const response = await axios.post('http://127.0.0.1:8000/generate-soap/', {
            transcript,
            model_id
        });

        return response.data
    } catch(error) {
        console.error("SOAP Note generation failed:", error);
        throw error;
    }
}