import React, { useEffect, useState, useRef } from "react";
import SoapSection from "./SoapSection";
import { SoapDisplayProps, UpdateSoapApprovalParams, UpdateSoapSectionParams } from "../../types/ClinicalNoteTypes";
import { updateSoapService } from "../../services/updateSoapService";

export default function SoapDisplay({ soapNote, setSoapNote, enableTyping }: SoapDisplayProps) {
  const [displayedText, setDisplayedText] = useState({
    Subjective: "",
    Objective: "",
    Assessment: "",
    Plan: "",
  });

  const [currentSection, setCurrentSection] = useState("Subjective");
  const previousNoteId = useRef<string | null>(null);

  useEffect(() => {
    // Only trigger if soapNote ID actually changed (new note generated)
    if (previousNoteId.current === soapNote._id) return;
    previousNoteId.current = soapNote._id;

    // Reset displayed text to empty
    setDisplayedText({
      Subjective: "",
      Objective: "",
      Assessment: "",
      Plan: "",
    });

    if (!enableTyping) {
      setDisplayedText({
        Subjective: soapNote.Subjective,
        Objective: soapNote.Objective,
        Assessment: soapNote.Assessment,
        Plan: soapNote.Plan,
      });
      return;
    }

    // Start typing animation
    const sections = ["Subjective", "Objective", "Assessment", "Plan"] as const;
    let sectionIndex = 0;

    const typeSection = () => {
      const section = sections[sectionIndex];
      const words = soapNote[section]?.split(" ") || [];
      let wordIndex = 0;

      const interval = setInterval(() => {
        setDisplayedText((prev) => ({
          ...prev,
          [section]: words.slice(0, wordIndex + 1).join(" "),
        }));
        wordIndex++;

        if (wordIndex >= words.length) {
          clearInterval(interval);
          sectionIndex++;
          if (sectionIndex < sections.length) {
            setCurrentSection(sections[sectionIndex]);
            setTimeout(typeSection, 500);
          }
        }
      }, 40);
    };

    typeSection();
  }, [soapNote._id, enableTyping]);


  const handleSave = async (section: string, newContent: string) => {
    try {
      const token = localStorage.getItem("token") || "";
      const params: UpdateSoapSectionParams = {
        _id: soapNote._id,
        section: section as any,
        content: newContent
      }
      const updatedNote = await updateSoapService(params, token);
      setDisplayedText({
        Subjective: updatedNote.Subjective,
        Objective: updatedNote.Objective,
        Assessment: updatedNote.Assessment,
        Plan: updatedNote.Plan,
      });
      setSoapNote(updatedNote);
    } catch(error) {
      console.error("Failed to fetch note:", (error as Error).message);
    }
  }

  const handleApprove = async () => {
    try {
      const token = localStorage.getItem("token") || "";
      const params: UpdateSoapApprovalParams = {
        _id: soapNote._id,
        approved: true
      }
      const response = await updateSoapService(params, token);
      setSoapNote(response);
    } catch (error) {
      console.error("Failed to approve note:", (error as Error).message);
    }
  };



  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            SOAP Note Generated
          </h1>
          <p className="text-gray-600">
            Review the structured clinical documentation below
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        {soapNote.approved ? (
        <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 inset-ring inset-ring-green-600/20">
          Status: Approved
        </span>
      ) : (
        <>
          <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 inset-ring inset-ring-yellow-600/20">
            Status: Unapproved
          </span>
          <button
            onClick={handleApprove}
            className="ml-2 px-3 py-1 text-xs font-medium bg-green-600 text-white rounded hover:bg-green-700"
          >
            Approve
          </button>
        </>
      )}
    </div>

      <SoapSection
        icon="💬"
        color="indigo"
        title="Subjective"
        subtitle="Patient-reported symptoms and history"
        content={displayedText.Subjective}
        onSave={handleSave}
      />
      <SoapSection
        icon="✅"
        color="green"
        title="Objective"
        subtitle="Clinical observations and measurements"
        content={displayedText.Objective}
        onSave={handleSave}
      />
      <SoapSection
        icon="💡"
        color="purple"
        title="Assessment"
        subtitle="Clinical diagnosis and interpretation"
        content={displayedText.Assessment}
        onSave={handleSave}
      />
      <SoapSection
        icon="📋"
        color="orange"
        title="Plan"
        subtitle="Treatment recommendations and next steps"
        content={displayedText.Plan}
        onSave={handleSave}
      />
    </div>
  );
}