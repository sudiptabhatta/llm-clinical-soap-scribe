import React from "react";
import { SoapSectionProps } from "../../types/ClinicalNoteTypes";

export default function SoapSection({ icon, color, title, subtitle, content }: SoapSectionProps) {
    const colorMap: Record<string, string> = {
        indigo: "bg-indigo-100 text-indigo-600",
        green: "bg-green-100 text-green-600",
        purple: "bg-purple-100 text-purple-600",
        orange: "bg-orange-100 text-orange-600",
    };

    return (
        <section className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
            <div className={`w-8 h-8 flex items-center justify-center rounded-full ${colorMap[color]}`}>
            <span className="text-lg">{icon}</span>
            </div>
            <div>
            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
            <p className="text-sm text-gray-500">{subtitle}</p>
            </div>
            </div>
            <p className="text-gray-700 mt-2 leading-relaxed">{content}</p>
        </section>
    )
}