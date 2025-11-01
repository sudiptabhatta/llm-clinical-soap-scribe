export interface LoginCredentials {
    credential: string; // Google OAuth token
}

export interface LoginResponse {
    token: string;
    user: {
        _id: string;
        email: string;
        name: string;
    };
}