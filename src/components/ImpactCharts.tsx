import { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { motion } from "motion/react";
import { Download, ArrowUpRight, Check } from "lucide-react";

interface QuarterlyRecord {
  quarter: string;
  year: number;
  enrolledNew: number;
  enrolledCum: number;
  vocationalNew: number;
  vocationalCum: number;
  mentalHealthNew: number;
  mentalHealthCum: number;
  activeNodes: number;
}

interface VocationalTrack {
  track: string;
  shortLabel: string;
  completed: number;
  incomeActiveRate: number;
  avgMonthlyIncome: number;
  cooperatives: number;
  colorLight: string;
  colorDark: string;
}

interface MentalHealthModality {
  name: string;
  sessions: number;
  share: number;
  resilienceGain: string;
  languages: string;
  facilitatorType: string;
  colorLight: string;
  colorDark: string;
}

const QUARTERLY_DATA: QuarterlyRecord[] = [
  { quarter: "Q1 '24", year: 2024, enrolledNew: 620, enrolledCum: 620, vocationalNew: 180, vocationalCum: 180, mentalHealthNew: 420, mentalHealthCum: 420, activeNodes: 12 },
  { quarter: "Q2 '24", year: 2024, enrolledNew: 780, enrolledCum: 1400, vocationalNew: 230, vocationalCum: 410, mentalHealthNew: 560, mentalHealthCum: 980, activeNodes: 15 },
  { quarter: "Q3 '24", year: 2024, enrolledNew: 940, enrolledCum: 2340, vocationalNew: 280, vocationalCum: 690, mentalHealthNew: 710, mentalHealthCum: 1690, activeNodes: 19 },
  { quarter: "Q4 '24", year: 2024, enrolledNew: 1060, enrolledCum: 3400, vocationalNew: 320, vocationalCum: 1010, mentalHealthNew: 840, mentalHealthCum: 2530, activeNodes: 24 },
  { quarter: "Q1 '25", year: 2025, enrolledNew: 1180, enrolledCum: 4580, vocationalNew: 370, vocationalCum: 1380, mentalHealthNew: 960, mentalHealthCum: 3490, activeNodes: 28 },
  { quarter: "Q2 '25", year: 2025, enrolledNew: 1290, enrolledCum: 5870, vocationalNew: 410, vocationalCum: 1790, mentalHealthNew: 1080, mentalHealthCum: 4570, activeNodes: 32 },
  { quarter: "Q3 '25", year: 2025, enrolledNew: 1380, enrolledCum: 7250, vocationalNew: 440, vocationalCum: 2230, mentalHealthNew: 1190, mentalHealthCum: 5760, activeNodes: 37 },
  { quarter: "Q4 '25", year: 2025, enrolledNew: 1470, enrolledCum: 8720, vocationalNew: 470, vocationalCum: 2700, mentalHealthNew: 1280, mentalHealthCum: 7040, activeNodes: 41 },
  { quarter: "Q1 '26", year: 2026, enrolledNew: 1540, enrolledCum: 10260, vocationalNew: 490, vocationalCum: 3190, mentalHealthNew: 1340, mentalHealthCum: 8380, activeNodes: 44 },
  { quarter: "Q2 '26", year: 2026, enrolledNew: 1610, enrolledCum: 11870, vocationalNew: 520, vocationalCum: 3710, mentalHealthNew: 1390, mentalHealthCum: 9770, activeNodes: 47 },
  { quarter: "Q3 '26", year: 2026, enrolledNew: 1660, enrolledCum: 13530, vocationalNew: 540, vocationalCum: 4250, mentalHealthNew: 1430, mentalHealthCum: 11200, activeNodes: 49 },
  { quarter: "Q4 '26", year: 2026, enrolledNew: 1710, enrolledCum: 15240, vocationalNew: 570, vocationalCum: 4820, mentalHealthNew: 1480, mentalHealthCum: 12680, activeNodes: 52 },
];

const VOCATIONAL_TRACKS: VocationalTrack[] = [
  {
    track: "Tailoring & Apparel",
    shortLabel: "Tailoring",
    completed: 1480,
    incomeActiveRate: 92,
    avgMonthlyIncome: 95,
    cooperatives: 5,
    colorLight: "#0d9488",
    colorDark: "#2dd4bf",
  },
  {
    track: "Silk Embroidery & Crafts",
    shortLabel: "Embroidery",
    completed: 1120,
    incomeActiveRate: 89,
    avgMonthlyIncome: 88,
    cooperatives: 4,
    colorLight: "#0f766e",
    colorDark: "#14b8a6",
  },
  {
    track: "Digital Freelancing & Translation",
    shortLabel: "Freelancing",
    completed: 960,
    incomeActiveRate: 84,
    avgMonthlyIncome: 165,
    cooperatives: 3,
    colorLight: "#d97706",
    colorDark: "#fbbf24",
  },
  {
    track: "Python & Web Basics",
    shortLabel: "Coding",
    completed: 680,
    incomeActiveRate: 79,
    avgMonthlyIncome: 210,
    cooperatives: 2,
    colorLight: "#4f46e5",
    colorDark: "#818cf8",
  },
  {
    track: "Graphic Design & UI",
    shortLabel: "Design",
    completed: 580,
    incomeActiveRate: 86,
    avgMonthlyIncome: 145,
    cooperatives: 2,
    colorLight: "#0284c7",
    colorDark: "#38bdf8",
  },
];

const MENTAL_HEALTH_MODALITIES: MentalHealthModality[] = [
  {
    name: "Weekly Sisterhood Circles",
    sessions: 5240,
    share: 41.3,
    resilienceGain: "+36%",
    languages: "Dari & Pashto",
    facilitatorType: "Trained female peer moderators",
    colorLight: "#4f46e5",
    colorDark: "#818cf8",
  },
  {
    name: "1-on-1 Tele-Counseling",
    sessions: 3420,
    share: 27.0,
    resilienceGain: "+44%",
    languages: "Dari, Pashto & English",
    facilitatorType: "Licensed Afghan female psychologists",
    colorLight: "#0d9488",
    colorDark: "#2dd4bf",
  },
  {
    name: "Trauma Healing Workshops",
    sessions: 2380,
    share: 18.8,
    resilienceGain: "+39%",
    languages: "Dari & Pashto",
    facilitatorType: "Clinical trauma specialists",
    colorLight: "#d97706",
    colorDark: "#fbbf24",
  },
  {
    name: "Somatic Grounding Clinics",
    sessions: 1640,
    share: 12.9,
    resilienceGain: "+31%",
    languages: "Dari & Pashto (Audio-first)",
    facilitatorType: "Certified wellbeing coaches",
    colorLight: "#0284c7",
    colorDark: "#38bdf8",
  },
];

type TimeframeKey = "all" | "2025-2026" | "2026";
type MetricMode = "cumulative" | "quarterly";
type SeriesFilter = "all" | "enrolled" | "vocational" | "mentalHealth";
type VocationalMetricView = "completed" | "incomeActiveRate";
type MentalHealthViewMode = "breakdown" | "trend";

function useIsDarkMode() {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : false
  );

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

const formatCompact = (value: number) => {
  if (value >= 1000) {
    const k = value / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return value.toString();
};

const formatFull = (value: number) => value.toLocaleString("en-US");

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: QuarterlyRecord;
}

interface CustomAreaTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  metricMode: MetricMode;
}

function CustomAreaTooltip({ active, payload, label, metricMode }: CustomAreaTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const record = payload[0]?.payload;

  return (
    <div className="rounded-xl bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-xl px-4 py-3 min-w-[230px]">
      <div className="flex items-center justify-between gap-4 pb-2 mb-2 border-b border-slate-200/80 dark:border-slate-700/80">
        <span className="text-xs font-bold text-slate-900 dark:text-white">{label}</span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {record ? `${record.activeNodes} active nodes` : ""}
        </span>
      </div>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-5 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              <span className="text-slate-600 dark:text-slate-300 truncate">{entry.name}</span>
            </div>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {typeof entry.value === "number" ? formatFull(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
        {metricMode === "cumulative" ? "Cumulative verified total through quarter" : "New verified cohort activity in quarter"}
      </div>
    </div>
  );
}

interface VocationalTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: VocationalTrack }>;
  view: VocationalMetricView;
}

function CustomVocationalTooltip({ active, payload, view }: VocationalTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-xl px-4 py-3 min-w-[220px]">
      <div className="text-xs font-bold text-slate-900 dark:text-white pb-2 mb-2 border-b border-slate-200/80 dark:border-slate-700/80">
        {item.track}
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Graduates Certified</span>
          <span className={`font-mono tabular-nums font-semibold ${view === "completed" ? "text-[#0d9488] dark:text-[#2dd4bf]" : "text-slate-900 dark:text-white"}`}>
            {formatFull(item.completed)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Income Activation</span>
          <span className={`font-mono tabular-nums font-semibold ${view === "incomeActiveRate" ? "text-[#d97706] dark:text-[#fbbf24]" : "text-slate-900 dark:text-white"}`}>
            {item.incomeActiveRate}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Avg. Home Earnings</span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
            ${item.avgMonthlyIncome}/mo
          </span>
        </div>
      </div>
    </div>
  );
}

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: MentalHealthModality }>;
}

function CustomPieTooltip({ active, payload }: PieTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-xl px-4 py-3 min-w-[215px]">
      <div className="text-xs font-bold text-slate-900 dark:text-white pb-2 mb-2 border-b border-slate-200/80 dark:border-slate-700/80">
        {item.name}
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Sessions Provided</span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
            {formatFull(item.sessions)} ({item.share}%)
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Pre/Post Resilience</span>
          <span className="font-mono tabular-nums font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
            {item.resilienceGain}
          </span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          {item.facilitatorType} · {item.languages}
        </div>
      </div>
    </div>
  );
}

export default function ImpactCharts() {
  const isDark = useIsDarkMode();
  const [timeframe, setTimeframe] = useState<TimeframeKey>("all");
  const [metricMode, setMetricMode] = useState<MetricMode>("cumulative");
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>("all");
  const [vocationalView, setVocationalView] = useState<VocationalMetricView>("completed");
  const [selectedVocationalIdx, setSelectedVocationalIdx] = useState<number>(0);
  const [mentalHealthView, setMentalHealthView] = useState<MentalHealthViewMode>("breakdown");
  const [selectedModalityIdx, setSelectedModalityIdx] = useState<number>(0);
  const [exportedCsv, setExportedCsv] = useState(false);

  const filteredData = useMemo(() => {
    if (timeframe === "2026") return QUARTERLY_DATA.filter((d) => d.year === 2026);
    if (timeframe === "2025-2026") return QUARTERLY_DATA.filter((d) => d.year >= 2025);
    return QUARTERLY_DATA;
  }, [timeframe]);

  const summaryStats = useMemo(() => {
    const first = filteredData[0];
    const last = filteredData[filteredData.length - 1];

    if (metricMode === "cumulative") {
      const enrolledTotal = last.enrolledCum;
      const vocationalTotal = last.vocationalCum;
      const mentalHealthTotal = last.mentalHealthCum;

      const enrolledGrowth = Math.round(((last.enrolledCum - first.enrolledCum) / Math.max(first.enrolledCum, 1)) * 100);
      const vocationalGrowth = Math.round(((last.vocationalCum - first.vocationalCum) / Math.max(first.vocationalCum, 1)) * 100);
      const mentalHealthGrowth = Math.round(((last.mentalHealthCum - first.mentalHealthCum) / Math.max(first.mentalHealthCum, 1)) * 100);

      return {
        enrolled: { value: enrolledTotal, deltaLabel: `+${formatFull(enrolledGrowth)}% over window`, sub: "Women & girls across 18 provinces" },
        vocational: { value: vocationalTotal, deltaLabel: `+${formatFull(vocationalGrowth)}% over window`, sub: "Verified track certifications" },
        mentalHealth: { value: mentalHealthTotal, deltaLabel: `+${formatFull(mentalHealthGrowth)}% over window`, sub: "Confidential care & circle sessions" },
      };
    }

    const enrolledPeriod = filteredData.reduce((acc, r) => acc + r.enrolledNew, 0);
    const vocationalPeriod = filteredData.reduce((acc, r) => acc + r.vocationalNew, 0);
    const mentalHealthPeriod = filteredData.reduce((acc, r) => acc + r.mentalHealthNew, 0);

    return {
      enrolled: { value: enrolledPeriod, deltaLabel: `${formatFull(last.enrolledNew)} in ${last.quarter}`, sub: "New enrollments in selected period" },
      vocational: { value: vocationalPeriod, deltaLabel: `${formatFull(last.vocationalNew)} in ${last.quarter}`, sub: "Graduates certified in period" },
      mentalHealth: { value: mentalHealthPeriod, deltaLabel: `${formatFull(last.mentalHealthNew)} in ${last.quarter}`, sub: "Sessions delivered in period" },
    };
  }, [filteredData, metricMode]);

  const palette = useMemo(
    () => ({
      enrolled: isDark ? "#2dd4bf" : "#0d9488",
      vocational: isDark ? "#fbbf24" : "#d97706",
      mentalHealth: isDark ? "#818cf8" : "#4f46e5",
      grid: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.08)",
      axis: isDark ? "#94a3b8" : "#64748b",
      referenceLine: isDark ? "rgba(45, 212, 191, 0.3)" : "rgba(13, 148, 136, 0.25)",
    }),
    [isDark]
  );

  const handleExportCsv = () => {
    const headers = [
      "Quarter",
      "Women Enrolled (New)",
      "Women Enrolled (Cumulative)",
      "Vocational Skills Completed (New)",
      "Vocational Skills Completed (Cumulative)",
      "Mental Health Sessions Provided (New)",
      "Mental Health Sessions Provided (Cumulative)",
      "Active Safe Nodes",
    ];
    const rows = filteredData.map((r) => [
      r.quarter,
      r.enrolledNew,
      r.enrolledCum,
      r.vocationalNew,
      r.vocationalCum,
      r.mentalHealthNew,
      r.mentalHealthCum,
      r.activeNodes,
    ]);
    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `esin-impact-metrics-${timeframe}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportedCsv(true);
    setTimeout(() => setExportedCsv(false), 3000);
  };

  const selectedTrack = VOCATIONAL_TRACKS[selectedVocationalIdx] ?? VOCATIONAL_TRACKS[0];
  const selectedModality = MENTAL_HEALTH_MODALITIES[selectedModalityIdx] ?? MENTAL_HEALTH_MODALITIES[0];

  const showEnrolled = seriesFilter === "all" || seriesFilter === "enrolled";
  const showVocational = seriesFilter === "all" || seriesFilter === "vocational";
  const showMentalHealth = seriesFilter === "all" || seriesFilter === "mentalHealth";

  const enrolledKey = metricMode === "cumulative" ? "enrolledCum" : "enrolledNew";
  const vocationalKey = metricMode === "cumulative" ? "vocationalCum" : "vocationalNew";
  const mentalHealthKey = metricMode === "cumulative" ? "mentalHealthCum" : "mentalHealthNew";

  return (
    <section className="mb-20" aria-labelledby="impact-analytics-heading">
      {/* Section Header & Global Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
            <span>MEAL Audited Telemetry</span>
            <span aria-hidden="true">·</span>
            <span>UNICEF &amp; UN Women Framework</span>
            <span aria-hidden="true">·</span>
            <span>Q1 2024 – Q4 2026</span>
          </div>
          <h2
            id="impact-analytics-heading"
            className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance"
          >
            Interactive Program Efficacy &amp; Growth Analytics
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mt-2 leading-relaxed">
            Explore verified quarterly trajectories across learner enrollment, vocational skill certification, and trauma-informed mental health delivery.
          </p>
        </div>

        {/* Interactive Toolbar */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Timeframe Segmented Control */}
          <div
            role="group"
            aria-label="Select reporting timeframe"
            className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70"
          >
            {(
              [
                { id: "all", label: "All-Time" },
                { id: "2025-2026", label: "2025–2026" },
                { id: "2026", label: "2026 YTD" },
              ] as const
            ).map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeframe(tf.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488] ${
                  timeframe === tf.id
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Export CSV Button */}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-[#0d9488] dark:hover:border-[#2dd4bf] hover:text-[#0d9488] dark:hover:text-[#2dd4bf] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488]"
          >
            {exportedCsv ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
            <span>{exportedCsv ? "CSV Exported" : "Export CSV"}</span>
          </button>
        </div>
      </div>

      {/* Primary Focal Chart Container */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 shadow-sm mb-8 overflow-hidden"
      >
        {/* Selectable Metric KPI Strip (Hairline Divided — Zero Nested Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800 border-b border-slate-200/80 dark:border-slate-800">
          {(
            [
              {
                key: "enrolled" as const,
                title: "Number of Women Enrolled",
                value: summaryStats.enrolled.value,
                delta: summaryStats.enrolled.deltaLabel,
                sub: summaryStats.enrolled.sub,
                swatch: palette.enrolled,
              },
              {
                key: "vocational" as const,
                title: "Vocational Skills Completed",
                value: summaryStats.vocational.value,
                delta: summaryStats.vocational.deltaLabel,
                sub: summaryStats.vocational.sub,
                swatch: palette.vocational,
              },
              {
                key: "mentalHealth" as const,
                title: "Mental Health Sessions Provided",
                value: summaryStats.mentalHealth.value,
                delta: summaryStats.mentalHealth.deltaLabel,
                sub: summaryStats.mentalHealth.sub,
                swatch: palette.mentalHealth,
              },
            ]
          ).map((kpi) => {
            const isActive = seriesFilter === "all" || seriesFilter === kpi.key;
            const isIsolated = seriesFilter === kpi.key;
            return (
              <button
                key={kpi.key}
                type="button"
                onClick={() => setSeriesFilter((prev) => (prev === kpi.key ? "all" : kpi.key))}
                aria-pressed={isIsolated}
                className={`text-left p-6 sm:p-7 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0d9488] ${
                  isIsolated
                    ? "bg-slate-50/90 dark:bg-slate-800/60"
                    : "hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                } ${!isActive ? "opacity-45" : "opacity-100"}`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: kpi.swatch }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                      {kpi.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                    {isIsolated ? "Showing only" : "Click to focus"}
                  </span>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white tracking-tight">
                    {formatFull(kpi.value)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold font-mono tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    {kpi.delta}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{kpi.sub}</p>
              </button>
            );
          })}
        </div>

        {/* Chart Sub-Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-8 pt-6 pb-2">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "Compare All Three" },
                { id: "enrolled", label: "Women Enrolled" },
                { id: "vocational", label: "Vocational Completed" },
                { id: "mentalHealth", label: "Mental Health Sessions" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSeriesFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488] ${
                  seriesFilter === tab.id
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700/80"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Toggle cumulative or quarterly view"
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setMetricMode("cumulative")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                metricMode === "cumulative"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Cumulative
            </button>
            <button
              type="button"
              onClick={() => setMetricMode("quarterly")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                metricMode === "quarterly"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Quarterly New
            </button>
          </div>
        </div>

        {/* Main Animated Area Chart */}
        <div className="px-3 sm:px-6 pt-4 pb-6">
          <div className="w-full h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                key={`${timeframe}-${metricMode}-${seriesFilter}`}
                data={filteredData}
                margin={{ top: 16, right: 20, left: 4, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="esinEnrolledGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.enrolled} stopOpacity={isDark ? 0.35 : 0.24} />
                    <stop offset="95%" stopColor={palette.enrolled} stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="esinMentalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.mentalHealth} stopOpacity={isDark ? 0.3 : 0.2} />
                    <stop offset="95%" stopColor={palette.mentalHealth} stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="esinVocationalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.vocational} stopOpacity={isDark ? 0.32 : 0.22} />
                    <stop offset="95%" stopColor={palette.vocational} stopOpacity={0.01} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />

                <XAxis
                  dataKey="quarter"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.axis, fontSize: 12, fontFamily: "JetBrains Mono, monospace" }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatCompact}
                  tick={{ fill: palette.axis, fontSize: 12, fontFamily: "JetBrains Mono, monospace" }}
                  width={48}
                />

                <Tooltip
                  content={<CustomAreaTooltip metricMode={metricMode} />}
                  cursor={{ stroke: palette.axis, strokeWidth: 1, strokeDasharray: "4 4" }}
                />

                {timeframe === "all" && (
                  <ReferenceLine
                    x="Q1 '25"
                    stroke={palette.referenceLine}
                    strokeDasharray="4 4"
                    label={{
                      value: "50-Node Scaling Launch",
                      position: "insideTopRight",
                      fill: palette.axis,
                      fontSize: 11,
                      fontFamily: "Plus Jakarta Sans, sans-serif",
                    }}
                  />
                )}

                {showEnrolled && (
                  <Area
                    type="monotone"
                    dataKey={enrolledKey}
                    name="Number of Women Enrolled"
                    stroke={palette.enrolled}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#esinEnrolledGrad)"
                    activeDot={{ r: 5, strokeWidth: 2, stroke: isDark ? "#0f172a" : "#ffffff" }}
                    isAnimationActive={true}
                    animationDuration={850}
                    animationEasing="ease-out"
                  />
                )}

                {showMentalHealth && (
                  <Area
                    type="monotone"
                    dataKey={mentalHealthKey}
                    name="Mental Health Sessions Provided"
                    stroke={palette.mentalHealth}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#esinMentalGrad)"
                    activeDot={{ r: 5, strokeWidth: 2, stroke: isDark ? "#0f172a" : "#ffffff" }}
                    isAnimationActive={true}
                    animationDuration={950}
                    animationEasing="ease-out"
                  />
                )}

                {showVocational && (
                  <Area
                    type="monotone"
                    dataKey={vocationalKey}
                    name="Vocational Skills Completed"
                    stroke={palette.vocational}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#esinVocationalGrad)"
                    activeDot={{ r: 5, strokeWidth: 2, stroke: isDark ? "#0f172a" : "#ffffff" }}
                    isAnimationActive={true}
                    animationDuration={1050}
                    animationEasing="ease-out"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Secondary Two-Column Deep-Dive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left Chart: Vocational Skills Completed by Specialization */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 shadow-sm p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Economic Autonomy · 4,820 Total Certified
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Vocational Skills Completed by Track
                </h3>
              </div>

              <div
                role="group"
                aria-label="Toggle vocational chart metric"
                className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 self-start shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setVocationalView("completed")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    vocationalView === "completed"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Graduates
                </button>
                <button
                  type="button"
                  onClick={() => setVocationalView("incomeActiveRate")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    vocationalView === "incomeActiveRate"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Income Rate %
                </button>
              </div>
            </div>

            <div className="w-full h-[270px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  key={`vocational-${vocationalView}`}
                  data={VOCATIONAL_TRACKS}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={palette.grid} />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    domain={vocationalView === "incomeActiveRate" ? [0, 100] : [0, "auto"]}
                    tickFormatter={(v) => (vocationalView === "incomeActiveRate" ? `${v}%` : formatCompact(v))}
                    tick={{ fill: palette.axis, fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortLabel"
                    axisLine={false}
                    tickLine={false}
                    width={82}
                    tick={{ fill: palette.axis, fontSize: 12, fontFamily: "Plus Jakarta Sans, sans-serif", fontWeight: 600 }}
                  />
                  <Tooltip
                    content={<CustomVocationalTooltip view={vocationalView} />}
                    cursor={{ fill: isDark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 23, 42, 0.04)" }}
                  />
                  <Bar
                    dataKey={vocationalView}
                    radius={[0, 8, 8, 0]}
                    barSize={24}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationEasing="ease-out"
                    onClick={(_data, idx) => {
                      if (typeof idx === "number") setSelectedVocationalIdx(idx);
                    }}
                    className="cursor-pointer"
                  >
                    {VOCATIONAL_TRACKS.map((entry, idx) => (
                      <Cell
                        key={entry.track}
                        fill={isDark ? entry.colorDark : entry.colorLight}
                        fillOpacity={selectedVocationalIdx === idx ? 1 : 0.75}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Selected Track Readout Strip (Hairline Divider, Zero Nested Cards) */}
          <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {selectedTrack.track}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click any bar to inspect track outcomes
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Certified</div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatFull(selectedTrack.completed)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Income Active</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                  {selectedTrack.incomeActiveRate}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Avg. Monthly</div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  ${selectedTrack.avgMonthlyIncome}/mo
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Chart: Mental Health Sessions Provided */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 shadow-sm p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Psychosocial Wellbeing · 12,680 Sessions Delivered
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Mental Health Sessions Provided
                </h3>
              </div>

              <div
                role="group"
                aria-label="Toggle mental health visualization"
                className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 self-start shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setMentalHealthView("breakdown")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    mentalHealthView === "breakdown"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  By Modality
                </button>
                <button
                  type="button"
                  onClick={() => setMentalHealthView("trend")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    mentalHealthView === "trend"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Quarterly Pace
                </button>
              </div>
            </div>

            {mentalHealthView === "breakdown" ? (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-6 h-[240px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={MENTAL_HEALTH_MODALITIES}
                        dataKey="sessions"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={94}
                        paddingAngle={3}
                        stroke="none"
                        isAnimationActive={true}
                        animationDuration={850}
                        animationEasing="ease-out"
                        onClick={(_data, idx) => {
                          if (typeof idx === "number") setSelectedModalityIdx(idx);
                        }}
                        className="cursor-pointer"
                      >
                        {MENTAL_HEALTH_MODALITIES.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={isDark ? entry.colorDark : entry.colorLight}
                            fillOpacity={selectedModalityIdx === idx ? 1 : 0.72}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center Donut Readout */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                      {selectedModality.share}%
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 max-w-[95px] leading-tight mt-0.5">
                      {formatFull(selectedModality.sessions)} sessions
                    </span>
                  </div>
                </div>

                {/* Interactive Modality Selector List */}
                <div className="sm:col-span-6 space-y-2">
                  {MENTAL_HEALTH_MODALITIES.map((mod, idx) => {
                    const active = selectedModalityIdx === idx;
                    return (
                      <button
                        key={mod.name}
                        type="button"
                        onClick={() => setSelectedModalityIdx(idx)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          active
                            ? "bg-slate-100/90 dark:bg-slate-800/80"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: isDark ? mod.colorDark : mod.colorLight }}
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {mod.name}
                          </span>
                        </div>
                        <span className="text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                          {formatFull(mod.sessions)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="w-full h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    key={`mh-trend-${timeframe}`}
                    data={filteredData}
                    margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                    <XAxis
                      dataKey="quarter"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: palette.axis, fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
                      dy={6}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={formatCompact}
                      tick={{ fill: palette.axis, fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
                      width={40}
                    />
                    <Tooltip
                      content={<CustomAreaTooltip metricMode="quarterly" />}
                      cursor={{ fill: isDark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 23, 42, 0.04)" }}
                    />
                    <Bar
                      dataKey="mentalHealthNew"
                      name="Mental Health Sessions Provided"
                      fill={palette.mentalHealth}
                      radius={[6, 6, 0, 0]}
                      barSize={26}
                      isAnimationActive={true}
                      animationDuration={800}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Selected Modality Detail Strip */}
          <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {selectedModality.name}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selectedModality.languages}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Sessions</div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatFull(selectedModality.sessions)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Resilience Lift</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                  {selectedModality.resilienceGain}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Delivery</div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug mt-0.5">
                  {selectedModality.facilitatorType}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
