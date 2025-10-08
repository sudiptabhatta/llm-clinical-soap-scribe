import React from "react";
import './App.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SoapNoteGeneration from "./pages/SoapNoteGeneration";


export default function App() {
    return (
      <>
      <BrowserRouter>
          <Routes>
            <Route path="/soapnote-generate" element={<SoapNoteGeneration />} />
          </Routes>
      </BrowserRouter>
    </>
    )
}