import React, { useEffect, useState } from "react";
import { SoapSectionProps } from "../../types/ClinicalNoteTypes";

export default function SoapSection({ icon, color, title, subtitle, content, onSave }: SoapSectionProps) {
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-100 text-indigo-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  const handleEditedContent = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditedContent(e.target.value);
  };

  const handleSave = () => {
    if (onSave) {
        onSave(title, editedContent);
    }
    setIsEditing(false);
  };

  return (
    <section className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 flex items-center justify-center rounded-full ${colorMap[color]}`}>
            <span className="text-lg">{icon}</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
            <p className="text-sm text-gray-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex gap-2 mt-1">
          {isEditing ? (
            <>
              <button onClick={handleSave} className="text-sm text-green-600 hover:underline">
                Save
              </button>
              <button onClick={() => setIsEditing(false)} className="text-sm text-gray-600 hover:underline">
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)} className="text-sm text-sky-600 hover:underline">
              Edit
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <textarea
          value={editedContent}
          onChange={handleEditedContent}
          className="w-full p-2 border rounded-md text-gray-700"
          rows={6}
        />
      ) : (
        <p className="text-gray-700 mt-2 leading-relaxed whitespace-pre-line">
          {content}
        </p>
      )}
    </section>
  );
}
