import React from "react";
import { TranscriptInputProps } from "../../types/TranscriptInputProps";

export default function TranscriptInput({ transcript, model, isLoading, setTranscript, setModel, handleSubmit }: TranscriptInputProps) {
  
  const handleModelChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setModel(event.target.value);
  };

  const handleTranscriptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTranscript(e.target.value);
  };

  return (
    <div className="flex items-center justify-center min-h-full p-6">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-200 mb-4">
            <svg
              className="w-8 h-8 text-[oklch(25.7%_0.09_281.288)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-3 text-balance">
            Generate SOAP Notes from Transcripts
          </h1>

          <p className="text-lg text-gray-600 text-balance">
            Enter your patient encounter transcript below to generate structured
            clinical documentation
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="flex items-center gap-3">
            <label
              htmlFor="model"
              className="text-sm font-medium text-gray-700"
            >
              AI Model:
            </label>

            <select
              id="model"
              value={model}
              onChange={handleModelChange}
              disabled={isLoading}
              className="block w-40 rounded-md border-2 border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[oklch(25.7%_0.09_281.288)]"
            >
              <option value="gpt-4o">GPT-4o</option>
              <option value="mistral">mistral:7b-instruct</option>
            </select>
          </div>

          <div className="relative">
            <textarea
              placeholder="Write your patient encounter transcript here... (e.g., 'Patient presents with chief complaint of headache for 3 days...')"
              value={transcript}
              onChange={handleTranscriptChange}
              disabled={isLoading}
              className={`w-full min-h-[200px] resize-none text-base border-2 rounded-md px-4 py-3 focus:outline-none ${
                isLoading
                  ? "bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
                  : "bg-white text-black border-gray-200 focus:border-[oklch(25.7%_0.09_281.288)]"
              }`}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={transcript.trim().length === 0 || isLoading}
              className={`inline-flex items-center justify-center px-8 py-2 text-white rounded-md transition ${
                transcript.trim().length === 0 || isLoading
                  ? "bg-[oklch(25.7%_0.09_281.288)] opacity-50 cursor-not-allowed"
                  : "bg-sky-600 hover:opacity-90"
              }`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 mr-2"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  Generate SOAP Note
                  <svg
                    className="w-4 h-4 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 p-4 rounded-lg bg-gray-100 border border-gray-300">
          <p className="text-sm text-gray-700">
            <strong className="text-gray-900">Tip:</strong> Include patient
            symptoms, observations, vital signs, and any relevant medical
            history for the most accurate SOAP note generation.
          </p>
        </div>
      </div>
    </div>
  );
}
