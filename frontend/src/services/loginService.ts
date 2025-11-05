import axios from '../config/axiosInstance';
import { LoginCredentials, LoginResponse } from '../types/UserTypes';

export const loginService = async (credential: LoginCredentials): Promise<LoginResponse> => {
    try {
        const response = await axios.post('/api/user/auth/google/callback', credential);
        return response.data;
    } catch(error) {
        throw error;
    }
}