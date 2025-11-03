import React, { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { soapGenerationService } from "../services/soapGenerationService";
import TranscriptInput from "../components/common/TranscriptInput";
import SoapDisplay from "../components/common/SoapDisplay";
import { SoapNote, SoapNoteSummary } from "../types/ClinicalNoteTypes";
import { noteListService } from "../services/noteListServices";

export default function SoapNoteGeneration() {
  const [transcript, setTranscript] = useState("");
  const [model, setModel] = useState("gpt-4o");
  const [isLoading, setIsLoading] = useState(false);
  const [soapNote, setSoapNote] = useState<SoapNote | null>(null);
  const [notes, setNotes] = useState<SoapNoteSummary[]>([]);
  const [isListLoading, setIsListLoading] = useState(true);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setIsListLoading(true);
        const token = localStorage.getItem("token") || "";
        const data = await noteListService(token);
        setNotes(data);
      } catch(error) {
        console.error("Failed to fetch notes:", error);
      } finally {
        setIsListLoading(false);
      }
    }

    fetchNotes();
  }, []);



  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (transcript.trim().length === 0) return;

    setIsLoading(true);

    try {
      const token = localStorage.getItem("token") || "";
      const response = await soapGenerationService({transcript, model_id: model}, token);

      setSoapNote(response); // store full SOAP note to display
      setNotes((prevNotes) => [...prevNotes, {_id: response._id, Subjective: response.Subjective}]);
      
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
      <Sidebar notes={notes} isLoading={isListLoading}/>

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
