import React, { useEffect, useState } from "react";
import { Line, Doughnut, Bar, Scatter } from "react-chartjs-2";
import { ChartOptions } from "chart.js";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ChartCard from "../components/dashboard/ChartCard";
import { CHART_COLORS } from "../components/dashboard/chartSetup";
import { analyticsService } from "../services/analyticsService";
import { noteListService } from "../services/noteListService";
import { AnalyticsData, TermFrequency } from "../types/AnalyticsTypes";
import { SoapNoteSummary } from "../types/ClinicalNoteTypes";
import { useNavigate } from "react-router-dom";

type TabKey = "usage" | "content";

const baseOptions: ChartOptions<any> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: "bottom" } },
};

const horizontalBarData = (items: TermFrequency[], color: string) => ({
  labels: items.map((i) => i.term),
  datasets: [
    {
      label: "Frequency",
      data: items.map((i) => i.count),
      backgroundColor: color,
      borderRadius: 4,
    },
  ],
});

const horizontalBarOptions: ChartOptions<"bar"> = {
  ...baseOptions,
  indexAxis: "y" as const,
  plugins: { legend: { display: false } },
  scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
};

export default function Dashboard() {
  const [tab, setTab] = useState<TabKey>("usage");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [notes, setNotes] = useState<SoapNoteSummary[]>([]);
  const [isListLoading, setIsListLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Sidebar note list (mirrors the SoapNoteGeneration page).
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setIsListLoading(true);
        const token = localStorage.getItem("token") || "";
        setNotes(await noteListService(token));
      } catch (err) {
        console.error("Failed to fetch notes:", (err as Error).message);
      } finally {
        setIsListLoading(false);
      }
    };
    fetchNotes();
  }, []);

  // Load all analytics for the dashboard.
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("token") || "";
        setData(await analyticsService(token));
        setError(null);
      } catch (err) {
        console.error("Failed to fetch analytics:", (err as Error).message);
        setError("Failed to load analytics.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const handleNewNote = () => navigate("/transcript");
  const handleSelectNote = (id: string) => navigate(`/soap/${id}`);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar
        notes={notes}
        isLoading={isListLoading}
        handleNewNote={handleNewNote}
        onNoteSelect={handleSelectNote}
      />

      <div className="flex flex-col flex-1">
        <Navbar />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p className="text-gray-600">Usage, operations and content insights for your SOAP notes</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 mb-6">
              <button
                onClick={() => setTab("usage")}
                className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${
                  tab === "usage"
                    ? "border-sky-600 text-sky-700"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Usage &amp; Operations
              </button>
              <button
                onClick={() => setTab("content")}
                className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${
                  tab === "content"
                    ? "border-sky-600 text-sky-700"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Transcript &amp; Content Analysis
              </button>
            </div>

            {isLoading ? (
              <p className="text-gray-500">Loading analytics…</p>
            ) : error ? (
              <p className="text-red-600">{error}</p>
            ) : !data ? null : tab === "usage" ? (
              <UsageTab data={data} />
            ) : (
              <ContentTab data={data} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// Tab 1 — Usage & Operations
function UsageTab({ data }: { data: AnalyticsData }) {
  const notesOverTime = {
    labels: data.notesOverTime.map((d) => d.date),
    datasets: [
      {
        label: "Notes",
        data: data.notesOverTime.map((d) => d.count),
        borderColor: CHART_COLORS.blue,
        backgroundColor: CHART_COLORS.blueFill,
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };

  const modelUsage = {
    labels: data.modelUsage.map((d) => d.model_id),
    datasets: [
      {
        data: data.modelUsage.map((d) => d.count),
        backgroundColor: CHART_COLORS.palette,
        borderWidth: 1,
      },
    ],
  };

  const approval = {
    labels: data.approvalRate.byModel.map((m) => m.model_id),
    datasets: [
      {
        label: "Approved",
        data: data.approvalRate.byModel.map((m) => m.approved),
        backgroundColor: CHART_COLORS.green,
      },
      {
        label: "Unapproved",
        data: data.approvalRate.byModel.map((m) => m.unapproved),
        backgroundColor: CHART_COLORS.amber,
      },
    ],
  };

  const stackedOptions: ChartOptions<"bar"> = {
    ...baseOptions,
    scales: {
      x: { stacked: true },
      y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  const responseTime = {
    labels: data.responseTimeByModel.map((m) => m.model_id),
    datasets: [
      {
        label: "Avg response time (ms)",
        data: data.responseTimeByModel.map((m) => m.avgMs),
        backgroundColor: data.responseTimeByModel.map(
          (_, i) => CHART_COLORS.palette[i % CHART_COLORS.palette.length]
        ),
        borderRadius: 4,
      },
    ],
  };

  const responseTimeOptions: ChartOptions<"bar"> = {
    ...baseOptions,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          afterLabel: (ctx) => {
            const m = data.responseTimeByModel[ctx.dataIndex];
            return `min ${m.minMs} ms · max ${m.maxMs} ms · n=${m.count}`;
          },
        },
      },
    },
    scales: { y: { beginAtZero: true, title: { display: true, text: "Milliseconds" } } },
  };

  const overall = data.approvalRate.overall;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard
        title="Notes generated over time"
        subtitle="Daily count of generated SOAP notes"
        className="lg:col-span-2"
      >
        {data.notesOverTime.length ? (
          <Line data={notesOverTime} options={baseOptions} />
        ) : (
          <EmptyState />
        )}
      </ChartCard>

      <ChartCard title="Model usage split" subtitle="Notes generated per model">
        {data.modelUsage.length ? (
          <Doughnut data={modelUsage} options={baseOptions} />
        ) : (
          <EmptyState />
        )}
      </ChartCard>

      <ChartCard
        title="Approval rate by model"
        subtitle={`Overall: ${(overall.rate * 100).toFixed(1)}% approved (${overall.approved}/${overall.total})`}
      >
        {data.approvalRate.byModel.length ? (
          <Bar data={approval} options={stackedOptions} />
        ) : (
          <EmptyState />
        )}
      </ChartCard>

      <ChartCard
        title="LLM response time by model"
        subtitle="Average generation latency (hover for min / max)"
        className="lg:col-span-2"
      >
        {data.responseTimeByModel.length ? (
          <Bar data={responseTime} options={responseTimeOptions} />
        ) : (
          <EmptyState />
        )}
      </ChartCard>
    </div>
  );
}

// Tab 2 — Transcript & Content Analysis
function ContentTab({ data }: { data: AnalyticsData }) {
  const lengthDist = {
    labels: data.transcriptLengthDistribution.map((b) => b.label),
    datasets: [
      {
        label: "Transcripts",
        data: data.transcriptLengthDistribution.map((b) => b.count),
        backgroundColor: CHART_COLORS.indigo,
        borderRadius: 4,
      },
    ],
  };

  const scatter = {
    datasets: [
      {
        label: "Notes",
        data: data.transcriptVsNoteLength.map((p) => ({
          x: p.transcriptLength,
          y: p.noteLength,
        })),
        backgroundColor: CHART_COLORS.teal,
      },
    ],
  };

  const scatterOptions: ChartOptions<"scatter"> = {
    ...baseOptions,
    plugins: { legend: { display: false } },
    scales: {
      x: { title: { display: true, text: "Transcript length (words)" }, beginAtZero: true },
      y: { title: { display: true, text: "Note length (words)" }, beginAtZero: true },
    },
  };

  const barHistOptions: ChartOptions<"bar"> = {
    ...baseOptions,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard
        title="Transcript length distribution"
        subtitle="How long input transcripts are (word count)"
      >
        {data.transcriptLengthDistribution.some((b) => b.count) ? (
          <Bar data={lengthDist} options={barHistOptions} />
        ) : (
          <EmptyState />
        )}
      </ChartCard>

      <ChartCard
        title="Transcript vs note length"
        subtitle="Input length compared to generated note length"
      >
        {data.transcriptVsNoteLength.length ? (
          <Scatter data={scatter} options={scatterOptions} />
        ) : (
          <EmptyState />
        )}
      </ChartCard>

      <ChartCard
        title="Conditions & treatments"
        subtitle="Most frequent terms in Assessment and Plan"
        className="lg:col-span-2"
      >
        {data.conditionTreatmentFrequency.length ? (
          <Bar
            data={horizontalBarData(data.conditionTreatmentFrequency, CHART_COLORS.blue)}
            options={horizontalBarOptions}
          />
        ) : (
          <EmptyState />
        )}
      </ChartCard>

      <SectionWordsCard data={data} />
    </div>
  );
}

const SECTION_OPTIONS: Array<{
  key: keyof AnalyticsData["sectionWordFrequency"];
  colorKey: keyof typeof CHART_COLORS;
}> = [
  { key: "Subjective", colorKey: "indigo" },
  { key: "Objective", colorKey: "green" },
  { key: "Assessment", colorKey: "purple" },
  { key: "Plan", colorKey: "orange" },
];

// Single card for feature #11: pick a SOAP section to view its common words.
function SectionWordsCard({ data }: { data: AnalyticsData }) {
  const [active, setActive] = useState<keyof AnalyticsData["sectionWordFrequency"]>(
    "Subjective"
  );
  const activeColorKey =
    SECTION_OPTIONS.find((s) => s.key === active)?.colorKey || "indigo";
  const activeColor = CHART_COLORS[activeColorKey] as string;
  const items = data.sectionWordFrequency[active] || [];

  return (
    <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Common words per section</h3>
          <p className="text-sm text-gray-500">
            Select a SOAP section to see its most frequent terms
          </p>
        </div>
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {SECTION_OPTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setActive(s.key)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                active === s.key
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {s.key}
            </button>
          ))}
        </div>
      </div>
      <div className="relative h-72">
        {items.length ? (
          <Bar data={horizontalBarData(items, activeColor)} options={horizontalBarOptions} />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full text-sm text-gray-400">
      No data yet
    </div>
  );
}
