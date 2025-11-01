import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SoapNoteGeneration from './pages/SoapNoteGeneration';
import GoogleAuthLogin from './pages/GoogleAuthLogin';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<GoogleAuthLogin />} />
        <Route path="/soapnote-generate" element={<SoapNoteGeneration />} />
      </Routes>
    </BrowserRouter>
  );
}