import React from 'react';
import {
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
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Users,
  Download,
  BookOpen,
  Award,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Wifi,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  ANALYTICS_LANGUAGES,
  ANALYTICS_MONTHLY,
  ANALYTICS_SUBJECTS,
} from '../data/libraryData';

export default function AdminDashboard({
  section,
  resources,
  schools,
  onModerate,
  onSyncAllSchools,
  isSyncingSchools,
  t,
}) {
  const pending = resources.filter((r) => r.status === 'pending');
  const totalStudents = schools.reduce((sum, s) => sum + s.students, 0);
  const totalOffline = schools.reduce((sum, s) => sum + s.offlinePacks, 0);
  const avgQuiz = Math.round(
    schools.reduce((sum, s) => sum + s.avgQuizScore, 0) / schools.length
  );

  if (section === 'moderation') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.moderation}</h1>
            <p className="text-sm text-[#5A6478]">
              Review teacher-submitted worksheets, experiments, and notes before district-wide release.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            {pending.length} pending review
          </span>
        </div>

        <div className="space-y-3">
          {resources.map((res) => (
            <div
              key={res.id}
              className="bg-white border border-[#E7E2D8] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF4F2] text-[#0F5C56]">
                    {res.type} · Grade {res.grade} · {res.subject}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      res.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : res.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {res.status === 'approved'
                      ? t.approved
                      : res.status === 'rejected'
                      ? t.rejected
                      : t.pendingApproval}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#1C2434]">{res.title}</h3>
                <p className="text-xs text-[#5A6478]">{res.summary}</p>
                <p className="text-[11px] text-[#5A6478]">
                  By <strong className="text-[#1C2434]">{res.author}</strong> · {res.school} ·{' '}
                  {res.sizeKb} KB
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onModerate(res.id, 'approved')}
                  disabled={res.status === 'approved'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] disabled:opacity-40 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.approve}
                </button>
                <button
                  type="button"
                  onClick={() => onModerate(res.id, 'rejected')}
                  disabled={res.status === 'rejected'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  {t.reject}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'sync') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.sync}</h1>
            <p className="text-sm text-[#5A6478]">
              Monitor rural school connectivity tiers and push delta textbook packs to offline kiosks.
            </p>
          </div>
          <button
            type="button"
            onClick={onSyncAllSchools}
            disabled={isSyncingSchools}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncingSchools ? 'animate-spin' : ''}`} />
            {isSyncingSchools ? 'Syncing Kiosks...' : 'Push Delta Sync to All Schools'}
          </button>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F4] border-b border-[#E7E2D8] text-[11px] uppercase tracking-wider text-[#5A6478]">
                <tr>
                  <th className="py-3 px-4 font-bold">School</th>
                  <th className="py-3 px-4 font-bold">Students</th>
                  <th className="py-3 px-4 font-bold">Network</th>
                  <th className="py-3 px-4 font-bold">Offline Packs</th>
                  <th className="py-3 px-4 font-bold">Avg Quiz</th>
                  <th className="py-3 px-4 font-bold">Last Sync</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE4]">
                {schools.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-3.5 px-4 font-semibold text-[#1C2434]">{s.name}</td>
                    <td className="py-3.5 px-4 text-[#5A6478]">{s.students}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF8F4] border border-[#E7E2D8] text-[#1C2434]">
                        <Wifi className="w-3 h-3 text-[#0F5C56]" />
                        {s.connectivity}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0F5C56]">{s.offlinePacks}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#1C2434]">{s.avgQuizScore}%</td>
                    <td className="py-3.5 px-4 text-xs text-[#5A6478]">{s.lastSync}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          s.status === 'Healthy'
                            ? 'bg-[#EAF4F2] text-[#0F5C56]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F5C56] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            District Education Office View
          </span>
          <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.analytics}</h1>
          <p className="text-sm text-[#5A6478]">
            Live adoption, offline download trends, and multilingual engagement across {schools.length} pilot government schools.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Active Students',
            value: totalStudents.toLocaleString(),
            delta: '+18% this term',
            icon: Users,
            accent: 'bg-[#EAF4F2] text-[#0F5C56]',
          },
          {
            label: 'Offline Packs Synced',
            value: totalOffline.toLocaleString(),
            delta: '91% rural coverage',
            icon: Download,
            accent: 'bg-[#FEF3C7] text-[#D97706]',
          },
          {
            label: 'Avg Quiz Mastery',
            value: `${avgQuiz}%`,
            delta: '+6 pts vs Aug',
            icon: Award,
            accent: 'bg-[#EEF2FF] text-[#4338CA]',
          },
          {
            label: 'Pending Reviews',
            value: pending.length,
            delta: 'Teacher uploads',
            icon: BookOpen,
            accent: 'bg-rose-50 text-rose-600',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-[#E7E2D8] rounded-2xl p-4 sm:p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5A6478]">{kpi.label}</span>
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${kpi.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-[#1C2434]">{kpi.value}</div>
              <div className="text-[11px] font-semibold text-[#0F5C56]">{kpi.delta}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-[#E7E2D8] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#1C2434] mb-1">
            Monthly Reads & Offline Downloads
          </h3>
          <p className="text-xs text-[#5A6478] mb-4">
            Steady growth driven by low-bandwidth offline textbook caching.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_MONTHLY}>
                <defs>
                  <linearGradient id="readGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F5C56" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0F5C56" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dlGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE5" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5A6478' }} />
                <YAxis tick={{ fontSize: 12, fill: '#5A6478' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E7E2D8',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="reads"
                  name="Chapters Read"
                  stroke="#0F5C56"
                  strokeWidth={2.5}
                  fill="url(#readGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="offlineDownloads"
                  name="Offline Downloads"
                  stroke="#D97706"
                  strokeWidth={2.5}
                  fill="url(#dlGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-2xl p-5 flex flex-col">
          <h3 className="text-sm font-bold text-[#1C2434] mb-1">Content by Language</h3>
          <p className="text-xs text-[#5A6478] mb-2">Multilingual reader share</p>
          <div className="h-56 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ANALYTICS_LANGUAGES}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {ANALYTICS_LANGUAGES.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => `${v}%`}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E7E2D8',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject Popularity Bar Chart */}
      <div className="bg-white border border-[#E7E2D8] rounded-2xl p-5">
        <h3 className="text-sm font-bold text-[#1C2434] mb-1">Most Read Subjects</h3>
        <p className="text-xs text-[#5A6478] mb-4">
          Regional languages include Hindi & Kannada textbooks.
        </p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ANALYTICS_SUBJECTS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFECE5" vertical={false} />
              <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#5A6478' }} />
              <YAxis tick={{ fontSize: 12, fill: '#5A6478' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E7E2D8',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="reads" name="Total Reads" fill="#0F5C56" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
