import React, { Suspense, lazy } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import Anonymous from './components/common/Anonymous';

const GoogleAuthLogin = lazy(() => import('./pages/GoogleAuthLogin'));
const SoapNoteGeneration = lazy(() => import("./pages/SoapNoteGeneration"));
const Dashboard = lazy(() => import("./pages/Dashboard"));


export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="text-center mt-8">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Anonymous><GoogleAuthLogin /></Anonymous>} />
          <Route path="/transcript" element={<ProtectedRoute><SoapNoteGeneration /></ProtectedRoute>} />
          <Route path="/soap/:_id" element={<ProtectedRoute><SoapNoteGeneration /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}