import React from 'react';
import Cookies from 'js-cookie';
import { Navigate } from 'react-router-dom';

export default function Anonymous({ children }: { children: JSX.Element }) {
    const token = localStorage.getItem('token');

    if (token) {
        return <Navigate to={'/transcript'} replace />;
    } else {
        return children;
    }
}