import axios from "../config/axiosInstance";
import { SoapNoteSummary } from "../types/ClinicalNoteTypes";

export const noteListService = async (header_token: string): Promise<SoapNoteSummary[]> => {
    try {
        const response = await axios.get("/api/soap/", { 
            headers: {
                Authorization: `Bearer ${header_token}`,
            },
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};
