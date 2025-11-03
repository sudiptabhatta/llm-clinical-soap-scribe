import axios from "../config/axiosInstance";
import { SoapNote } from "../types/ClinicalNoteTypes";

export const noteDetailService = async (_id: string, header_token: string): Promise<SoapNote> => {
    try {
        const response = await axios.get(`/api/soap/${_id}`, {
            headers: {
                Authorization: `Bearer ${header_token}`,
            },
        });
        return response.data;
    } catch(error) {
        throw error;
    }
}