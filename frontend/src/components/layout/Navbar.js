import React from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="border-b border-border bg-card">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-900">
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
            SOAP Notes Generator
          </span>
        </div>

        <div className="flex items-center gap-8">
          <button>
            <Link to="/login" className="text-md font-medium">Login</Link>
          </button>
          <button>
            <Link to="/signup" className="text-md font-medium text-white px-4 py-2 rounded-md bg-indigo-900">Sign Up</Link>
          </button>
        </div>
      </div>
    </nav>
  );
}
