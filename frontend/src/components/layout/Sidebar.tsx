import React, { useEffect } from "react";
import { SidebarProps } from "../../types/ClinicalNoteTypes";
import { useNavigate } from "react-router-dom";

export default function Sidebar({notes, isLoading, handleNewNote, onNoteSelect}: SidebarProps) {

  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate('/login');
  }

  return (
    <aside className="w-64 h-screen bg-gray-700 text-white flex flex-col justify-between divide-y divide-gray-600">
       <div className="border-b border-gray-700 p-4 divide-y">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white">
              {user?.name || "" }
            </span>
            <span className="text-xs text-gray-300">{user?.email || ""}</span>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-700 p-4">
        <button onClick={handleNewNote} className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:opacity-90 text-white font-medium px-3 py-2 rounded-md transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Note
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
        {isLoading ? (
          <p className="text-sm text-gray-400">Loading notes...</p>
        ) : notes.length === 0 ? (
          <p className="text-sm text-gray-400">No notes yet.</p>
        ) : (
          notes.map((note) => (
            <button
              key={note._id}
              onClick={() => {onNoteSelect(note._id)}}
              className="w-full flex items-center gap-2 px-3 py-2 text-left rounded-lg text-sm hover:bg-gray-600 transition-colors"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
              <span className="truncate">
                {note.Subjective.split(" ").slice(0, 30).join(" ")}...
              </span>
            </button>
          ))
        )}
      </div>

      <div className="border-t border-gray-700 p-4">
        <button onClick={handleLogout} className="w-full flex items-center gap-2 text-sm text-white hover:bg-gray-700 px-3 py-2 rounded-md transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          Logout
        </button>
      </div>
    </aside>
  );
}