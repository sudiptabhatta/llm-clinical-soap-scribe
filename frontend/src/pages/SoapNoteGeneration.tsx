import React, { useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { generateSoapNote } from "../services/generateSoapService";
import TranscriptInput from "../components/common/TranscriptInput";
import SoapDisplay from "../components/common/SoapDisplay";
import { SoapNote } from "../types/ClinicalNoteTypes";

export default function SoapNoteGeneration() {
  const [transcript, setTranscript] = useState("");
  const [model, setModel] = useState("gpt-4o");
  const [isLoading, setIsLoading] = useState(false);
  const [soapNote, setSoapNote] = useState<SoapNote | null>(null);


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (transcript.trim().length === 0) return;

    setIsLoading(true);

    try {
      const response = await generateSoapNote({transcript, model_id: model}, localStorage.getItem("token") || "");

      setSoapNote(response); // store SOAP note to display
      
    } catch (error) {
      console.error("Error generating SOAP note:", (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle creating a new note (reset state)
  const handleNewNote = () => {
    setTranscript("");
    setModel("gpt-4o");
    setSoapNote(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />

      <div className="flex flex-col flex-1">
        <Navbar />

        <main className="flex-1 overflow-y-auto">
          {!soapNote ? (
            <TranscriptInput
              transcript={transcript}
              model={model}
              isLoading={isLoading}
              setTranscript={setTranscript}
              setModel={setModel}
              handleSubmit={handleSubmit}
            />
          ) : (
            <SoapDisplay soapNote={soapNote} handleNewNote={handleNewNote} />
          )}
        </main>
      </div>
    </div>
  );
}
