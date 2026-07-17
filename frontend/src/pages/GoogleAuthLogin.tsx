import React from "react";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { useNavigate } from 'react-router-dom';
import { loginService } from "../services/loginService";
import { LoginCredentials } from "../types/UserTypes";

export default function GoogleAuthLogin() {
    const navigate = useNavigate();

    const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
        try {
            if (!credentialResponse.credential) {
                throw new Error('No credential received from Google');
            }

            // Get the raw token and format it according to LoginCredentials interface
            const credentials: LoginCredentials = {
                credential: credentialResponse.credential
            };

            // send token to backend for verification
            const response = await loginService(credentials);

            const {token, user} = response;   
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            navigate('/transcript');

        } catch (error) {
            console.error('Authentication error:', error);
            navigate('/login');
        }
    } 

    const handleGoogleError = async () => {
        console.log("Login Failed");
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
        <div className="w-full max-w-md rounded-lg bg-white shadow-md p-8 text-center space-y-6">
            <div className="flex justify-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-sky-600">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.6a1 1 0 01.7.3l5.4 5.4a1 1 0 01.3.7V19a2 2 0 01-2 2z" />
                </svg>
            </div>
            </div>

            <h2 className="text-2xl font-semibold text-center">Welcome to Clinical Note Assistant</h2>
            <p className="text-gray-600 text-sm">Sign in with your Google account to continue</p>
            <div className="flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    theme="outline"
                    size="large"
                    shape="rectangular"
                    text="signin_with"
                    width="300"
                    logo_alignment="center"
                />
            </div>
        </div>
        </div>
  );
}