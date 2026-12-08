import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ASSETS } from '../data/initialData';
import { DraftItem, NavTab, QuestionItem, UserRole } from '../types';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  lecturerName: string;
  drafts: DraftItem[];
  questions: QuestionItem[];
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'courses', label: 'My Courses', icon: 'menu_book' },
  { id: 'studio', label: 'AI Content Studio', icon: 'auto_awesome' },
  { id: 'simulator', label: 'Simulator Library', icon: 'memory' },
  { id: 'questions', label: 'Question Bank', icon: 'quiz' },
  { id: 'labs', label: 'Assignments & Labs', icon: 'science' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  role,
  onChangeRole,
  lecturerName,
  drafts,
  questions,
  children,
}) => {
  const [roleOpen, setRoleOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const roleRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { title: string; subtitle: string; tab: NavTab; icon: string }[] = [];
    NAV_ITEMS.forEach((item) => {
      if (item.label.toLowerCase().includes(q)) {
        results.push({ title: item.label, subtitle: 'Workspace View', tab: item.id, icon: item.icon });
      }
    });
    drafts.forEach((d) => {
      if (d.title.toLowerCase().includes(q) || d.subtitle.toLowerCase().includes(q)) {
        results.push({ title: d.title, subtitle: d.subtitle, tab: 'studio', icon: 'edit_note' });
      }
    });
    questions.forEach((qs) => {
      if (
        qs.prompt.toLowerCase().includes(q) ||
        qs.topicLabel.toLowerCase().includes(q) ||
        qs.clo.toLowerCase().includes(q)
      ) {
        results.push({
          title: `${qs.clo} • ${qs.topicLabel}`,
          subtitle: qs.prompt.slice(0, 68) + '...',
          tab: 'questions',
          icon: 'quiz',
        });
      }
    });
    if ('mqtt broker qos2 pubrel'.includes(q) || q.includes('mqtt') || q.includes('sim')) {
      results.push({
        title: 'MQTT Broker Simulator',
        subtitle: 'Interactive QoS 0/1/2 Handshake & Network Drop',
        tab: 'simulator',
        icon: 'memory',
      });
    }
    return results.slice(0, 6);
  }, [searchQuery, drafts, questions]);

  const pendingDraftCount = drafts.filter((d) => d.status === 'pending').length;

  const renderSidebarContent = (onItemClick?: () => void) => (
    <>
      <div>
        {/* Brand Anchor */}
        <div className="px-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center text-on-primary shadow-sm shrink-0">
              <span className="material-symbols-outlined">hub</span>
            </div>
            <div className="min-w-0">
              <span className="block text-[17px] font-display font-bold tracking-tight text-primary dark:text-inverse-primary truncate">
                IoT Teaching Studio
              </span>
              <span className="block text-[11px] font-semibold tracking-wider uppercase text-on-surface-variant dark:text-slate-400">
                NetClass BMI
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main Navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onItemClick?.();
                }}
                className={`w-full flex items-center gap-3 py-2.5 px-3.5 rounded-lg text-sm transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-surface-container/80 dark:bg-slate-800 text-primary dark:text-inverse-primary font-bold shadow-xs'
                    : 'text-on-surface-variant dark:text-slate-300 font-medium hover:bg-surface-container/70 dark:hover:bg-slate-800/70 hover:text-primary dark:hover:text-inverse-primary'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Lecturer Profile Footer */}
      <div className="pt-4 mt-4 border-t border-outline-variant/40 dark:border-slate-800">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-surface-container-low/70 dark:bg-slate-800/70">
          <img
            src={ASSETS.lecturerAvatar}
            alt={lecturerName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-fixed dark:ring-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-on-surface dark:text-slate-100 truncate">
              {lecturerName}
            </p>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 truncate">
              {role} • UniKL BMI
            </p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop SideNavBar */}
      <aside className="hidden lg:flex flex-col justify-between sticky top-0 h-screen w-64 shrink-0 bg-surface-container-lowest/75 dark:bg-slate-900/80 backdrop-blur-md border-r border-outline-variant/40 dark:border-slate-800 shadow-sm dark:shadow-none py-6 px-4 z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-primary/30 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex flex-col justify-between w-72 max-w-[82vw] h-full bg-surface-container-lowest/95 dark:bg-slate-900/95 backdrop-blur-xl py-6 px-4 shadow-xl border-r border-outline-variant/40 dark:border-slate-800">
            <div className="flex items-center justify-end mb-2">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-between overflow-y-auto">
              {renderSidebarContent(() => setMobileNavOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TopNavBar */}
        <header className="sticky top-0 z-40 flex justify-between items-center w-full px-4 sm:px-6 py-3 bg-surface-container-lowest/80 dark:bg-slate-900/85 backdrop-blur-md border-b border-outline-variant/30 dark:border-slate-800 shadow-sm dark:shadow-none">
          {/* Left: Mobile Menu + Search Bar */}
          <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg text-primary dark:text-inverse-primary hover:bg-surface-container dark:hover:bg-slate-800 transition-colors"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <span className="lg:hidden text-base font-display font-bold tracking-tight text-primary dark:text-inverse-primary whitespace-nowrap">
              IoT Teaching Studio
            </span>
            <div className="relative hidden sm:block w-full max-w-md" ref={searchRef}>
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant dark:text-slate-400 text-[20px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search topics, CLOs, simulators, or students..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-container-lowest/85 dark:bg-slate-800/90 border border-outline-variant/60 dark:border-slate-700 text-sm text-on-surface dark:text-slate-100 placeholder:text-on-surface-variant/70 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-container dark:focus:ring-inverse-primary focus:border-primary-container transition-all"
              />
              {searchFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl glass-elevated py-2 z-50 border border-outline-variant/40 dark:border-slate-700">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        onSelectTab(res.tab);
                        setSearchFocused(false);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-surface-container/70 dark:hover:bg-slate-800 flex items-center gap-3 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-primary dark:text-inverse-primary">
                        {res.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-on-surface dark:text-slate-100 truncate">
                          {res.title}
                        </p>
                        <p className="text-xs text-on-surface-variant dark:text-slate-400 truncate">
                          {res.subtitle}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Role Switcher, Notifications, Help, Avatar */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Role Switcher */}
            <div className="relative" ref={roleRef}>
              <button
                type="button"
                onClick={() => setRoleOpen((o) => !o)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-fixed/80 dark:bg-slate-800 hover:bg-primary-fixed dark:hover:bg-slate-700 text-on-primary-fixed dark:text-inverse-primary text-xs sm:text-sm font-semibold transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">badge</span>
                <span>Role: {role}</span>
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>
              {roleOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl glass-elevated py-1.5 z-50">
                  {(['Lecturer', 'Student', 'Coordinator'] as UserRole[]).map((optionRole) => {
                    const active = role === optionRole;
                    return (
                      <button
                        key={optionRole}
                        type="button"
                        onClick={() => {
                          onChangeRole(optionRole);
                          setRoleOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-colors ${
                          active
                            ? 'text-primary dark:text-inverse-primary font-semibold bg-surface-container/60 dark:bg-slate-800'
                            : 'text-on-surface-variant dark:text-slate-300 hover:bg-surface-container/60 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span>{optionRole}</span>
                        {active && <span className="material-symbols-outlined text-[16px]">check</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-full text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-800 hover:text-primary dark:hover:text-inverse-primary transition-colors"
              >
                <span className="material-symbols-outlined">notifications</span>
                {pendingDraftCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-bloom-create" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl glass-elevated p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-outline-variant/30 dark:border-slate-700 pb-2">
                    <span className="text-sm font-semibold text-primary dark:text-inverse-primary">
                      Studio Alerts
                    </span>
                    <span className="text-xs text-on-surface-variant dark:text-slate-400">
                      {pendingDraftCount} drafts · 2 topic alerts
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('studio');
                      setNotifOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-surface-container-low/80 dark:bg-slate-800/80 hover:bg-surface-container dark:hover:bg-slate-800 transition-colors"
                  >
                    <p className="text-xs font-semibold text-primary dark:text-inverse-primary">
                      {pendingDraftCount} AI Drafts Awaiting Review
                    </p>
                    <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-0.5">
                      Topic 3.2 & Week 8 quiz ready in AI Content Studio.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('analytics');
                      setNotifOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-error-container/40 dark:bg-red-950/40 hover:bg-error-container/60 transition-colors"
                  >
                    <p className="text-xs font-semibold text-error dark:text-red-300">
                      5 Students Flagged At Risk
                    </p>
                    <p className="text-xs text-on-surface-variant dark:text-slate-300 mt-0.5">
                      Subnetting VLSM (41% avg) & MQTT QoS 2 (54% avg).
                    </p>
                  </button>
                </div>
              )}
            </div>

            {/* Help */}
            <button
              type="button"
              aria-label="Help"
              onClick={() => setHelpOpen(true)}
              className="p-2 rounded-full text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-slate-800 hover:text-primary dark:hover:text-inverse-primary transition-colors"
            >
              <span className="material-symbols-outlined">help</span>
            </button>

            <img
              src={ASSETS.lecturerAvatar}
              alt={lecturerName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-primary-fixed dark:ring-slate-700 hidden sm:block"
            />
          </div>
        </header>

        {/* Coordinator Mode Banner */}
        {role === 'Coordinator' && (
          <div className="bg-primary-container text-on-primary px-6 py-2 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">verified_user</span>
              <span>
                <strong>Programme Coordinator View:</strong> Reviewing OBE / CLO1–CLO5 accreditation metrics across UniKL BMI IoT cohorts.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChangeRole('Lecturer')}
              className="px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
            >
              Return to Lecturer Role
            </button>
          </div>
        )}

        {/* Active Page Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Help Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/35 backdrop-blur-xs">
          <div className="glass-elevated rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/40 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary dark:text-inverse-primary">
                  help
                </span>
                <h2 className="text-lg font-display font-bold text-primary dark:text-inverse-primary">
                  IoT Teaching Studio Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container dark:hover:bg-slate-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-on-surface-variant dark:text-slate-300">
              <p>
                <strong className="text-on-surface dark:text-slate-100">AI Content Studio:</strong>{' '}
                Author and refine Bloom-tagged slides and Malaysian IoT examples with real-time AI assistance.
              </p>
              <p>
                <strong className="text-on-surface dark:text-slate-100">MQTT Broker Simulator:</strong>{' '}
                Demonstrate QoS 0, 1, and 2 handshakes, Retained messages, LWT, and packet-loss recovery live in class.
              </p>
              <p>
                <strong className="text-on-surface dark:text-slate-100">Role Switcher:</strong>{' '}
                Switch to <em>Role: Student</em> in the top bar anytime to preview the mobile-first NetClass BMI student experience as Haziq bin Ahmad.
              </p>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-unikl-royal transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
