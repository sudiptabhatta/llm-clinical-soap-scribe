import React, { Suspense, lazy } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import Anonymous from './components/common/Anonymous';

const GoogleAuthLogin = lazy(() => import('./pages/GoogleAuthLogin'));
const SoapNoteGeneration = lazy(() => import("./pages/SoapNoteGeneration"));


export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="text-center mt-8">Loading...</div>}>
        <Routes>
          <Route path="/login" element={<Anonymous><GoogleAuthLogin /></Anonymous>} />
          <Route path="/transcript" element={<ProtectedRoute><SoapNoteGeneration /></ProtectedRoute>} />
          <Route path="/soap/:_id" element={<ProtectedRoute><SoapNoteGeneration /></ProtectedRoute>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}