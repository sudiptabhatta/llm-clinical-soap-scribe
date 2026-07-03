import axios from '../config/axiosInstance';
import { SoapNote, UpdateSoapParams, UpdateSoapSectionParams } from '../types/ClinicalNoteTypes';

export const updateSoapService = async (params: UpdateSoapParams, header_token: string): Promise<SoapNote> => {
  try {
    const { _id, ...updateData } = params;
    const response = await axios.patch(`/api/soap/${_id}`, updateData,
      {
        headers: {
          Authorization: `Bearer ${header_token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
