import React, { useState } from 'react';
import { NavTab } from '../types';

interface MyCoursesViewProps {
  onNavigate: (tab: NavTab) => void;
  onSelectStudioTopic: (topic: string) => void;
}

const COURSES = [
  {
    code: 'ITT-302',
    title: 'Connectivity & Networks for IoT',
    cohort: 'Bachelor & Diploma · 84 Active Students',
    attainment: '82%',
    modules: [
      {
        name: 'Module 1: Networking Protocols',
        topics: ['1.1 OSI vs TCP/IP Stack', '1.2 HTTP/HTTPS & RESTful IoT'],
        progress: 94,
        clo: 'CLO1 · CLO2',
      },
      {
        name: 'Module 2: Data Link & Network Layer',
        topics: ['2.5 IPv4 VLSM Subnetting', '2.6 6LoWPAN & IPv6 Addressing'],
        progress: 78,
        clo: 'CLO3 · CLO4',
      },
      {
        name: 'Module 3: Session & Application Layer',
        topics: ['Topic 3.3: MQTT Fundamentals', 'Topic 3.4: CoAP & Lightweight REST'],
        progress: 72,
        clo: 'CLO4 · CLO5',
      },
    ],
  },
  {
    code: 'BITE 2043',
    title: 'Internet of Things Systems',
    cohort: 'Year 2 · 42 Active Students',
    attainment: '79%',
    modules: [
      {
        name: 'Module 1: Sensor & Edge Nodes',
        topics: ['1.1 ESP32 & DHT22 Telemetry', '1.2 Low-Power Sleep Modes'],
        progress: 100,
        clo: 'CLO1',
      },
      {
        name: 'Module 2: Telemetry Messaging',
        topics: ['Topic 3.3: MQTT Fundamentals', 'Topic 4.1: LoRaWAN Architecture'],
        progress: 72,
        clo: 'CLO2 · CLO3',
      },
    ],
  },
];

export const MyCoursesView: React.FC<MyCoursesViewProps> = ({
  onNavigate,
  onSelectStudioTopic,
}) => {
  const [selectedCourseCode, setSelectedCourseCode] = useState('ITT-302');
  const activeCourse = COURSES.find((c) => c.code === selectedCourseCode) ?? COURSES[0];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-on-surface-variant dark:text-slate-400">
            NetClass BMI · Academic Session 2025/2026
          </p>
          <h1 className="font-display text-3xl font-bold text-primary dark:text-white mt-1">
            My IoT Courses &amp; Syllabus
          </h1>
        </div>
        <div className="inline-flex rounded-xl bg-surface-container dark:bg-slate-800 p-1 border border-outline-variant/40 dark:border-slate-700">
          {COURSES.map((course) => (
            <button
              key={course.code}
              type="button"
              onClick={() => setSelectedCourseCode(course.code)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                selectedCourseCode === course.code
                  ? 'bg-primary-container text-on-primary shadow-xs'
                  : 'text-on-surface-variant dark:text-slate-300 hover:text-primary dark:hover:text-white'
              }`}
            >
              {course.code}
            </button>
          ))}
        </div>
      </div>

      {/* Course Overview Card */}
      <section className="glass-elevated rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-secondary dark:text-teal-300">
            {activeCourse.code} · {activeCourse.cohort}
          </p>
          <h2 className="font-display text-2xl font-bold text-primary dark:text-white">
            {activeCourse.title}
          </h2>
          <p className="text-sm text-on-surface-variant dark:text-slate-300">
            OBE-aligned curriculum with embedded MQTT broker simulations, Bloom-tagged assessments, and Malaysian smart agriculture labs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container hover:bg-unikl-royal text-on-primary text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>Open AI Content Studio</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest/85 dark:bg-slate-800 border border-primary-container/30 dark:border-slate-700 text-primary dark:text-inverse-primary text-sm font-semibold hover:bg-surface-container dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">memory</span>
            <span>Launch Simulator</span>
          </button>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeCourse.modules.map((mod) => (
          <div key={mod.name} className="glass-card rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-unikl-royal dark:text-inverse-primary">
                  {mod.clo}
                </span>
                <span className="text-xs font-bold text-secondary dark:text-teal-300 tabular-nums">
                  {mod.progress}% complete
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-primary dark:text-white">
                {mod.name}
              </h3>
              <div className="w-full h-2 rounded-full bg-surface-container-high dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-container dark:bg-teal-400"
                  style={{ width: `${mod.progress}%` }}
                />
              </div>
              <ul className="space-y-2 pt-1">
                {mod.topics.map((topic) => (
                  <li key={topic}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectStudioTopic(topic);
                        onNavigate('studio');
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-surface-container-low/80 dark:bg-slate-800/80 hover:bg-surface-container dark:hover:bg-slate-800 flex items-center justify-between text-sm text-on-surface dark:text-slate-100 transition-colors"
                    >
                      <span className="truncate">{topic}</span>
                      <span className="material-symbols-outlined text-[16px] text-primary dark:text-inverse-primary shrink-0">
                        arrow_forward
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-outline-variant/30 dark:border-slate-700 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onNavigate('questions')}
                className="text-primary dark:text-inverse-primary hover:underline"
              >
                Question Bank
              </button>
              <button
                type="button"
                onClick={() => onNavigate('labs')}
                className="text-secondary dark:text-teal-300 hover:underline"
              >
                Labs &amp; Rubrics
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
