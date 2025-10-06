import React from "react";
import './App.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TranscriptInput from "./pages/TranscriptInput";


export default function App() {
    return (
      <>
      <BrowserRouter>
          <Routes>
            <Route path="/transcript-input" element={<TranscriptInput />} />
          </Routes>
      </BrowserRouter>
    </>
    )
}