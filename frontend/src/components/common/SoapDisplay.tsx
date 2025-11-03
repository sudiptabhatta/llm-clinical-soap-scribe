import React, { useEffect, useState } from "react";
import SoapSection from "./SoapSection";
import { SoapDisplayProps } from "../../types/ClinicalNoteTypes";

export default function SoapDisplay({ soapNote, handleNewNote, enableTyping }: SoapDisplayProps) {
  // this state holds what is currently visible in each section which starts empty for all four.
  const [displayedText, setDisplayedText] = useState({
    Subjective: "",
    Objective: "",
    Assessment: "",
    Plan: "",
  });

  // this state tracks progress.
  const [currentSection, setCurrentSection] = useState("Subjective");

  // it runs once when the soapnote arrives.
  useEffect(() => {
    // disable typing
    if (!enableTyping) {
      setDisplayedText({
        Subjective: soapNote.Subjective,
        Objective: soapNote.Objective,
        Assessment: soapNote.Assessment,
        Plan: soapNote.Plan,
      });
      return; // skip typing animation
    }

    // enable typing
    const sections = ["Subjective", "Objective", "Assessment", "Plan"] as const;
    let sectionIndex = 0;

    // one section at a time
    const typeSection = () => {
      const section = sections[sectionIndex]; // pick the current section by index
      const words = soapNote[section]?.split(" ") || []; // split section's full text into words
      let wordIndex = 0;

      // typing interval
      const interval = setInterval(() => {
        // every 40s, it updates displayedText
        setDisplayedText((prev) => ({
          ...prev,
          [section]: words.slice(0, wordIndex + 1).join(" "),
        }));
        wordIndex++;

        if (wordIndex >= words.length) {
          clearInterval(interval); // stops typing that section.
          sectionIndex++;
          if (sectionIndex < sections.length) {
            setCurrentSection(sections[sectionIndex]);
            setTimeout(typeSection, 500); // small delay before next section starts
          }
        }
      }, 40); // typing speed (ms per word)
    };

    typeSection();
  }, [soapNote, enableTyping]);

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

        <button
          onClick={handleNewNote}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-50 border rounded-md hover:opacity-90 transition"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Note
        </button>
      </div>

      <SoapSection
        icon="💬"
        color="indigo"
        title="Subjective"
        subtitle="Patient-reported symptoms and history"
        content={displayedText.Subjective}
      />
      <SoapSection
        icon="✅"
        color="green"
        title="Objective"
        subtitle="Clinical observations and measurements"
        content={displayedText.Objective}
      />
      <SoapSection
        icon="💡"
        color="purple"
        title="Assessment"
        subtitle="Clinical diagnosis and interpretation"
        content={displayedText.Assessment}
      />
      <SoapSection
        icon="📋"
        color="orange"
        title="Plan"
        subtitle="Treatment recommendations and next steps"
        content={displayedText.Plan}
      />

      <div className="flex justify-end">
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white text-sm font-medium rounded-md hover:opacity-90 transition">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Export as PDF
        </button>
      </div>
    </div>
  );
}