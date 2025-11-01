import axios from '../config/nodeAxiosInstance';
import { LoginCredentials, LoginResponse } from '../types/LoginTypes';

export const loginService = async (credential: LoginCredentials): Promise<LoginResponse> => {
    try {
        const response = await axios.post<LoginResponse>('/api/auth/google/callback', credential);
        return response.data;
    } catch(error) {
        throw error;
    }
}