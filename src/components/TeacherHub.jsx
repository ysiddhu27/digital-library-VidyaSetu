import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Plus,
  ThumbsUp,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { GRADES, SUBJECTS } from '../data/libraryData';

export default function TeacherHub({
  resources,
  mode,
  t,
  onShareResource,
  onUpvoteResource,
  onNotify,
}) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [type, setType] = useState('Lesson Plan');
  const [subject, setSubject] = useState('Science');
  const [grade, setGrade] = useState(8);
  const [language, setLanguage] = useState('en');
  const [school, setSchool] = useState('GHS Tumakuru Rural');
  const [filterType, setFilterType] = useState('All');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    onShareResource({
      title: title.trim(),
      summary: summary.trim(),
      type,
      subject,
      grade: Number(grade),
      language,
      school: school.trim() || 'Government High School',
    });
    setTitle('');
    setSummary('');
  };

  if (mode === 'share') {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.shareResource}</h1>
          <p className="text-sm text-[#5A6478]">
            Contribute lesson plans, worksheets, or chapter notes. Items go to DEO Moderation for quality verification before reaching all schools.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E7E2D8] rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1C2434]">Resource Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Hands-on Fractions Activity Using Paper Strips"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1C2434]">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
              >
                <option value="Lesson Plan">Lesson Plan</option>
                <option value="Worksheet">Worksheet</option>
                <option value="Experiment Guide">Experiment Guide</option>
                <option value="Teaching Guide">Teaching Guide</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1C2434]">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1C2434]">Grade</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    Grade {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1C2434]">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="kn">ಕನ್ನಡ</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1C2434]">School Name</label>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1C2434]">Short Description & Key Content</label>
            <textarea
              required
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explain classroom steps, materials needed, and how this helps students..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30 resize-none"
            />
          </div>

          <div className="p-4 rounded-2xl border border-dashed border-[#0F5C56]/40 bg-[#EAF4F2]/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#0F5C56]/20 flex items-center justify-center text-[#0F5C56]">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1C2434]">Auto-Compressed for 2G/3G</p>
                <p className="text-[11px] text-[#5A6478]">
                  Text packs are bundled under 150 KB for rural offline kiosks.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F5C56] text-white text-sm font-bold hover:bg-[#0B4843] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Submit for District Sharing
          </button>
        </form>
      </div>
    );
  }

  const visible = resources.filter(
    (r) => filterType === 'All' || r.type === filterType
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.teacherHub}</h1>
          <p className="text-sm text-[#5A6478]">
            Peer-shared lesson plans, low-cost science experiments, and bilingual bridge sheets across government schools.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Lesson Plan', 'Worksheet', 'Experiment Guide', 'Teaching Guide'].map((ft) => (
            <button
              key={ft}
              type="button"
              onClick={() => setFilterType(ft)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                filterType === ft
                  ? 'bg-[#0F5C56] text-white border-[#0F5C56]'
                  : 'bg-white text-[#5A6478] border-[#E7E2D8] hover:border-[#0F5C56]/40'
              }`}
            >
              {ft}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((res) => (
          <article
            key={res.id}
            className="bg-white border border-[#E7E2D8] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#0F5C56]/40 transition"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF4F2] text-[#0F5C56]">
                    {res.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF8F4] border border-[#E7E2D8] text-[#5A6478]">
                    Grade {res.grade} · {res.subject}
                  </span>
                </div>

                {res.status === 'approved' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F5C56]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.approved}
                  </span>
                ) : res.status === 'rejected' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {t.rejected}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D97706]">
                    <Clock className="w-3.5 h-3.5" />
                    {t.pendingApproval}
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-[#1C2434] leading-snug">{res.title}</h3>
              <p className="text-xs text-[#5A6478] leading-relaxed">{res.summary}</p>
              <p className="text-[11px] font-medium text-[#5A6478]">
                Shared by <span className="text-[#1C2434] font-semibold">{res.author}</span> ·{' '}
                {res.school} · {res.date}
              </p>
            </div>

            <div className="pt-3 border-t border-[#F0ECE4] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpvoteResource(res.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E7E2D8] hover:border-[#0F5C56]/40 hover:bg-[#EAF4F2] text-xs font-semibold text-[#0F5C56] cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {res.upvotes}
                </button>
                <span className="text-[11px] text-[#5A6478] inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  {res.sizeKb} KB
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onNotify(`Saved "${res.title}" (${res.sizeKb} KB) for classroom printing.`, 'success')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save Pack
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
