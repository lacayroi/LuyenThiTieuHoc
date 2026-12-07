import React, { useState } from 'react';
import { BookMarked, ChevronDown, ChevronUp, FileSpreadsheet, Globe, Languages, Lightbulb } from 'lucide-react';
import { STUDY_DOCUMENTS } from '../data/documents';
import type { StudyDocument } from '../types/exam';

export const DocumentViewer: React.FC = () => {
  const [filterCat, setFilterCat] = useState<'all' | StudyDocument['category']>('all');
  const [expandedId, setExpandedId] = useState<string>(STUDY_DOCUMENTS[0].id);

  const filtered =
    filterCat === 'all' ? STUDY_DOCUMENTS : STUDY_DOCUMENTS.filter((d) => d.category === filterCat);

  const getIcon = (cat: StudyDocument['category']) => {
    switch (cat) {
      case 'matrix':
        return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
      case 'textbook-guide':
        return <BookMarked className="w-5 h-5 text-amber-600" />;
      case 'timo-vocab':
        return <Globe className="w-5 h-5 text-sky-600" />;
      case 'archimedes-tips':
        return <Lightbulb className="w-5 h-5 text-violet-600" />;
      case 'english-vocab':
        return <Languages className="w-5 h-5 text-fuchsia-600" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'Tất cả tài liệu' },
          { key: 'matrix', label: 'Ma trận Bộ GD&ĐT' },
          { key: 'textbook-guide', label: '3 Bộ sách SGK' },
          { key: 'timo-vocab', label: 'Từ vựng Toán TIMO' },
          { key: 'archimedes-tips', label: 'Công thức Tư duy' },
          { key: 'english-vocab', label: 'Tiếng Anh' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilterCat(item.key as typeof filterCat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              filterCat === item.key
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((doc) => {
          const isOpen = expandedId === doc.id;
          return (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? '' : doc.id)}
                className="w-full p-4 text-left flex items-start justify-between gap-3 hover:bg-slate-50/70 transition cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                    {getIcon(doc.category)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {doc.badge}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">{doc.gradeScope}</span>
                    </div>
                    <h3 className="font-bold text-slate-800 mt-1 text-[15px]">{doc.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{doc.summary}</p>
                  </div>
                </div>
                <div className="shrink-0 text-slate-400 mt-1">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-5 pt-2 border-t border-slate-100 space-y-5 bg-slate-50/40">
                  {doc.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-2.5">
                      <h4 className="font-bold text-sm text-slate-800">{sec.heading}</h4>
                      {sec.bullets && (
                        <ul className="space-y-1.5 text-sm text-slate-700">
                          {sec.bullets.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.table && (
                        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                          <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="bg-slate-100/80 text-slate-700 font-bold">
                              <tr>
                                {sec.table.headers.map((h, hIdx) => (
                                  <th key={hIdx} className="px-3.5 py-2.5 border-b border-slate-200">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {sec.table.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-3.5 py-2.5 align-top ${
                                        cIdx === 0 ? 'font-semibold text-slate-800' : 'text-slate-600'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
