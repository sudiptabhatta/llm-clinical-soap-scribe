import React from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="border-b border-border bg-card">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-600">
            <svg
              className="w-5 h-5 text-white"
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
          <span className="text-lg font-semibold text-foreground">
            Medical SOAP Notes
          </span>
        </div>

        <div>
          <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-md bg-gray-50 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700 transition-all duration-200">
            <svg
              className="w-5 h-5 text-sky-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7m-9 2v8m4-8l7-7 2 2m-2 10v8M5 12l-2 2m16-2l2 2"
              />
            </svg>
            Dashboard
          </Link>
        </div>
      </div>
    </nav>
  );
}
