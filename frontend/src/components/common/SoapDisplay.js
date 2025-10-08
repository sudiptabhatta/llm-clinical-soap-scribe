import React from "react";

export default function SoapDisplay({ soapNote, handleNewNote }) {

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
      <section className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 flex items-center justify-center bg-indigo-100 rounded-full">
            <span className="text-indigo-600 text-lg">💬</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Subjective</h2>
            <p className="text-sm text-gray-500">
              Patient-reported symptoms and history
            </p>
          </div>
        </div>
        <p className="text-gray-700 mt-2 leading-relaxed">
          {soapNote.Subjective}
        </p>
      </section>

      <section className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 flex items-center justify-center bg-green-100 rounded-full">
            <span className="text-green-600 text-lg">✅</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Objective</h2>
            <p className="text-sm text-gray-500">
              Clinical observations and measurements
            </p>
          </div>
        </div>
        <p className="text-gray-700 mt-2 leading-relaxed">
          {soapNote.Objective}
        </p>
      </section>

      <section className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 flex items-center justify-center bg-purple-100 rounded-full">
            <span className="text-purple-600 text-lg">💡</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Assessment</h2>
            <p className="text-sm text-gray-500">
              Clinical diagnosis and interpretation
            </p>
          </div>
        </div>
        <p className="text-gray-700 mt-2 leading-relaxed">
          {soapNote.Assessment}
        </p>
      </section>

      <section className="mb-8 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-full">
            <span className="text-orange-600 text-lg">📋</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Plan</h2>
            <p className="text-sm text-gray-500">
              Treatment recommendations and next steps
            </p>
          </div>
        </div>
        <p className="text-gray-700 mt-2 leading-relaxed">
          {soapNote.Plan}
        </p>
      </section>

      <div className="flex justify-end">
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-900 text-white text-sm font-medium rounded-md hover:opacity-90 transition">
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
