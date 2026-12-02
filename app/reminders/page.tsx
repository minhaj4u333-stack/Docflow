'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BellRing,
  Clock3,
  Eye,
  FileCheck2,
  History,
  Mail,
  Pause,
  Play,
  Plus,
  Save,
  Search,
  Send,
  Users,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useDocFlowStore } from '@/lib/store';
import { ReminderRecord, ReminderStep, ReminderTemplate } from '@/lib/types';
import { formatDate, formatDateTime } from '@/lib/utils';

type ReminderFilter = 'All statuses' | ReminderRecord['status'];

const SAMPLE_VALUES: Record<string, string> = {
  client_name: 'David Reynolds',
  company_name: 'Apex Media Dynamics Ltd',
  document_list: 'bank statements, sales invoices, and expense receipts',
  due_date: '5 Dec 2026',
  upload_link: 'https://demo.docflow.local/portal/sample',
};

function renderVariables(value: string) {
  return value.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => SAMPLE_VALUES[key] || `{{${key}}}`);
}

function cloneTemplate(template: ReminderTemplate): ReminderTemplate {
  return { ...template, steps: template.steps.map((step) => ({ ...step })) };
}

export default function RemindersPage() {
  const {
    reminders,
    reminderTemplates,
    templateAssignments,
    requests,
    metrics,
    setReminderStatus,
    simulateReminder,
    saveReminderTemplate,
    assignTemplateToRequest,
    showToast,
    markOnboardingStep,
  } = useDocFlowStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'builder'>('overview');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReminderFilter>('All statuses');
  const [selectedRecord, setSelectedRecord] = useState<ReminderRecord | null>(null);
  const [previewStepId, setPreviewStepId] = useState('');
  const [historyRecord, setHistoryRecord] = useState<ReminderRecord | null>(null);
  const [templateId, setTemplateId] = useState(reminderTemplates[0]?.id || '');
  const [assignedRequestId, setAssignedRequestId] = useState(requests[0]?.id || '');
  const [draft, setDraft] = useState<ReminderTemplate | null>(null);
  const [savedLabel, setSavedLabel] = useState('');

  const filteredReminders = useMemo(() => reminders.filter((reminder) => {
    const matchesText = [reminder.clientName, reminder.companyName, reminder.requestTitle, reminder.reminderType]
      .some((value) => value.toLowerCase().includes(query.toLowerCase()));
    return matchesText && (statusFilter === 'All statuses' || reminder.status === statusFilter);
  }), [reminders, query, statusFilter]);

  const scheduledCount = reminders.filter((reminder) => reminder.status === 'Scheduled').length;
  const simulatedCount = reminders.filter((reminder) => reminder.status === 'Simulated Sent').length;
  const activeSequences = new Set(reminders.filter((reminder) => reminder.status === 'Scheduled').map((reminder) => reminder.requestId)).size;
  const overdueClients = new Set(requests.filter((request) => request.status === 'Overdue').map((request) => request.clientId)).size;
  const activeTemplate = reminderTemplates.find((template) => template.id === templateId) || reminderTemplates[0];
  const activeDraft = draft || activeTemplate;
  const currentStep = activeDraft?.steps.find((step) => step.id === previewStepId) || activeDraft?.steps[0];
  const assignedRequest = requests.find((request) => request.id === assignedRequestId);
  const assignedRecord = reminders.find((reminder) => reminder.requestId === assignedRequestId);

  const updateStep = (stepId: string, updates: Partial<ReminderStep>) => {
    if (!activeDraft) return;
    setDraft({
      ...activeDraft,
      steps: activeDraft.steps.map((step) => step.id === stepId ? { ...step, ...updates } : step),
    });
  };

  const saveTemplate = () => {
    if (!activeDraft?.name.trim()) {
      showToast('Add a name before saving this reminder template.', 'error');
      return;
    }
    if (!activeDraft.steps.some((step) => step.enabled)) {
      showToast('Enable at least one reminder step before saving.', 'error');
      return;
    }
    saveReminderTemplate(activeDraft);
    setSavedLabel('Saved');
    window.setTimeout(() => setSavedLabel(''), 1800);
    markOnboardingStep('reminders');
  };

  const addStep = () => {
    if (!activeDraft) return;
    const step: ReminderStep = {
      id: `step-${Date.now()}`,
      delayDays: (activeDraft.steps[activeDraft.steps.length - 1]?.delayDays || 0) + 3,
      label: 'New reminder',
      subject: 'A reminder for {{company_name}}',
      body: 'Hi {{client_name}},\n\nWe are following up on {{document_list}} for {{company_name}}. Please upload the documents by {{due_date}}.\n\n{{upload_link}}\n\nThanks,\nApex Accounting',
      enabled: true,
    };
    setDraft({ ...activeDraft, steps: [...activeDraft.steps, step] });
    setPreviewStepId(step.id);
  };

  const removeStep = (stepId: string) => {
    if (!activeDraft) return;
    if (activeDraft.steps.length === 1) {
      showToast('A template needs at least one reminder step.', 'error');
      return;
    }
    setDraft({ ...activeDraft, steps: activeDraft.steps.filter((step) => step.id !== stepId) });
  };

  const pauseOrResume = (record: ReminderRecord) => {
    setReminderStatus(record.id, record.status === 'Paused' ? 'Scheduled' : 'Paused');
    showToast(record.status === 'Paused' ? 'Reminder sequence resumed.' : 'Reminder sequence paused.', 'success');
  };

  const cancelReminder = (record: ReminderRecord) => {
    if (record.status === 'Cancelled') return;
    if (!window.confirm(`Cancel the reminder for ${record.clientName}? This only changes the local demo schedule.`)) return;
    setReminderStatus(record.id, 'Cancelled');
    showToast('Reminder cancelled in demo mode.', 'success');
  };

  return (
    <AppShell
      title="Automated reminders"
      subtitle="Manage collection sequences and preview every message before it is simulated."
      actions={
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          Demo mode · no emails are sent
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200">
          <button onClick={() => setActiveTab('overview')} className={`border-b-2 px-3 py-2 text-sm font-semibold ${activeTab === 'overview' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>Reminder activity</button>
          <button onClick={() => setActiveTab('builder')} className={`border-b-2 px-3 py-2 text-sm font-semibold ${activeTab === 'builder' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>Sequence builder</button>
        </div>

        {activeTab === 'overview' ? (
          <>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <KpiCard label="Active sequences" value={activeSequences} note="Requests with scheduled reminders" icon={<BellRing className="h-4 w-4" />} tone="blue" />
              <KpiCard label="Pending reminders" value={scheduledCount} note="Queued in this demo" icon={<Clock3 className="h-4 w-4" />} tone="amber" />
              <KpiCard label="Reminders simulated" value={simulatedCount} note="No messages were delivered" icon={<Send className="h-4 w-4" />} tone="indigo" />
              <KpiCard label="Overdue clients" value={overdueClients} note="Unique clients with overdue requests" icon={<Users className="h-4 w-4" />} tone="rose" />
              <KpiCard label="Requests completed" value={metrics.completedRequests} note="All requirements approved" icon={<FileCheck2 className="h-4 w-4" />} tone="emerald" />
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Reminder schedule</h2>
                  <p className="mt-1 text-xs text-slate-500">Actions update local demo history only.</p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reminders" className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-56" />
                  </label>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ReminderFilter)} aria-label="Filter reminders by status" className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-500">
                    {(['All statuses', 'Scheduled', 'Simulated Sent', 'Paused', 'Cancelled'] as ReminderFilter[]).map((status) => <option key={status}>{status}</option>)}
                  </select>
                </div>
              </div>
              {filteredReminders.length === 0 ? (
                <div className="p-12 text-center">
                  <BellRing className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-700">No reminders match your filters</p>
                  <p className="mt-1 text-xs text-slate-500">Try another search or status.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Client</th>
                        <th className="px-4 py-3 font-semibold">Document request</th>
                        <th className="px-4 py-3 font-semibold">Reminder type</th>
                        <th className="px-4 py-3 font-semibold">Scheduled date</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredReminders.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">{record.clientName}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{record.companyName}</p>
                          </td>
                          <td className="max-w-[230px] px-4 py-4">
                            <Link href={`/requests/${record.requestId}`} className="line-clamp-2 font-medium text-slate-700 hover:text-blue-600">{record.requestTitle}</Link>
                          </td>
                          <td className="px-4 py-4 text-slate-600">{record.reminderType}</td>
                          <td className="px-4 py-4 text-slate-600">{formatDate(record.scheduledAt)}</td>
                          <td className="px-4 py-4"><StatusPill status={record.status} /></td>
                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-1">
                              <button title="Preview email" aria-label={`Preview email for ${record.clientName}`} onClick={() => setSelectedRecord(record)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"><Eye className="h-4 w-4" /></button>
                              <button title="View reminder history" aria-label={`View history for ${record.clientName}`} onClick={() => setHistoryRecord(record)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"><History className="h-4 w-4" /></button>
                              {record.status === 'Scheduled' || record.status === 'Paused' ? (
                                <button title={record.status === 'Paused' ? 'Resume sequence' : 'Pause sequence'} aria-label={`${record.status === 'Paused' ? 'Resume' : 'Pause'} sequence for ${record.clientName}`} onClick={() => pauseOrResume(record)} className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 focus:outline-none focus:ring-2 focus:ring-blue-500">{record.status === 'Paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</button>
                              ) : null}
                              {record.status !== 'Cancelled' && (
                                <button title="Cancel reminder" aria-label={`Cancel reminder for ${record.clientName}`} onClick={() => cancelReminder(record)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-blue-500"><XCircle className="h-4 w-4" /></button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Build your sequence</h2>
                  <p className="mt-1 text-xs text-slate-500">Design a reusable series of client reminders.</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={templateId} onChange={(event) => {
                    const id = event.target.value;
                    setTemplateId(id);
                    setDraft(null);
                  }} aria-label="Choose reminder template" className="h-9 max-w-48 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
                    {reminderTemplates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
                  </select>
                  <Button size="sm" variant="outline" onClick={() => {
                    if (!activeDraft) return;
                    const template = { ...cloneTemplate(activeDraft), id: `template-${Date.now()}`, name: 'New reminder template' };
                    setTemplateId(template.id);
                    setDraft(template);
                    setSavedLabel('');
                  }}><Plus className="h-4 w-4" />New</Button>
                </div>
              </div>
              {activeDraft && (
                <>
                  <label className="block text-xs font-semibold text-slate-700">Template name
                    <input value={activeDraft.name} onChange={(event) => setDraft({ ...activeDraft, name: event.target.value })} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                  </label>
                  <div className="space-y-3">
                    {activeDraft.steps.map((step, index) => (
                      <div key={step.id} className="relative rounded-xl border border-slate-200 bg-white p-4">
                        {index < activeDraft.steps.length - 1 && <div className="absolute -bottom-4 left-6 z-10 h-4 border-l border-dashed border-slate-300" />}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{index + 1}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-800">Day</span>
                              <input type="number" min={0} value={step.delayDays} onChange={(event) => updateStep(step.id, { delayDays: Math.max(0, Number(event.target.value)) })} aria-label={`Delay in days for step ${index + 1}`} className="h-8 w-16 rounded-lg border border-slate-200 px-2 text-center text-xs focus:border-blue-500 focus:outline-none" />
                              <span className="text-xs text-slate-500">·</span>
                              <input value={step.label} onChange={(event) => updateStep(step.id, { label: event.target.value })} aria-label={`Reminder step ${index + 1} label`} className="h-8 min-w-32 rounded-lg border border-slate-200 px-2 text-xs font-semibold focus:border-blue-500 focus:outline-none" />
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <label className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-slate-600">
                              <input type="checkbox" checked={step.enabled} onChange={(event) => updateStep(step.id, { enabled: event.target.checked })} className="h-4 w-4 accent-blue-600" />
                              Enabled
                            </label>
                            <button onClick={() => removeStep(step.id)} aria-label={`Remove ${step.label}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><XCircle className="h-4 w-4" /></button>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-3">
                          <label className="text-[11px] font-semibold text-slate-600">Email subject
                            <input value={step.subject} onChange={(event) => updateStep(step.id, { subject: event.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-blue-500" />
                          </label>
                          <label className="text-[11px] font-semibold text-slate-600">Email body
                            <textarea value={step.body} onChange={(event) => updateStep(step.id, { body: event.target.value })} rows={5} className="mt-1 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal leading-relaxed outline-none focus:border-blue-500" />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <Button variant="outline" size="sm" onClick={addStep}><Plus className="h-4 w-4" />Add reminder step</Button>
                    <div className="flex items-center gap-2">
                      {savedLabel && <span className="text-xs font-medium text-emerald-700">{savedLabel}</span>}
                      <Button size="sm" onClick={saveTemplate}><Save className="h-4 w-4" />Save template</Button>
                    </div>
                  </div>
                </>
              )}
            </section>

            <aside className="space-y-4">
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Live email preview</h2>
                    <p className="mt-1 text-xs text-slate-500">Sample values · preview only</p>
                  </div>
                  <Mail className="h-4 w-4 text-blue-600" />
                </div>
                {activeDraft && currentStep ? (
                  <>
                    <div className="mb-3">
                      <label htmlFor="preview-step" className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400">Preview step</label>
                      <select id="preview-step" value={currentStep.id} onChange={(event) => setPreviewStepId(event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs">{activeDraft.steps.map((step) => <option key={step.id} value={step.id}>Day {step.delayDays} · {step.label}</option>)}</select>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      <div className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">To: david@apexmedia.co.uk</div>
                      <div className="border-b border-slate-100 px-3 py-3 text-xs"><span className="font-semibold text-slate-500">Subject: </span><span className="font-semibold text-slate-800">{renderVariables(currentStep.subject)}</span></div>
                      <div className="whitespace-pre-wrap px-3 py-4 text-xs leading-relaxed text-slate-600">{renderVariables(currentStep.body)}</div>
                    </div>
                    <p className="mt-3 text-[10px] leading-relaxed text-slate-400">Variables supported: {'{{client_name}}'}, {'{{company_name}}'}, {'{{document_list}}'}, {'{{due_date}}'}, {'{{upload_link}}'}</p>
                  </>
                ) : <p className="text-xs text-slate-500">Create a step to preview your message.</p>}
              </section>

              <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
                <h3 className="text-sm font-bold text-slate-900">Assign to a request</h3>
                <p className="mt-1 text-xs text-slate-600">Choose a request to preview the template assignment.</p>
                <select value={assignedRequestId} onChange={(event) => setAssignedRequestId(event.target.value)} aria-label="Choose a request for template assignment" className="mt-3 h-10 w-full rounded-lg border border-blue-200 bg-white px-3 text-xs">
                  {requests.filter((request) => request.status !== 'Draft').map((request) => <option key={request.id} value={request.id}>{request.clientCompany} · {request.accountingPeriod}</option>)}
                </select>
                <select value={templateAssignments[assignedRequestId] || templateId} onChange={(event) => assignTemplateToRequest(assignedRequestId, event.target.value)} aria-label="Assign reminder template" className="mt-2 h-10 w-full rounded-lg border border-blue-200 bg-white px-3 text-xs">
                  {reminderTemplates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
                </select>
                <div className="mt-3 rounded-lg bg-white/80 p-3 text-[11px] text-slate-600">
                  {assignedRequest ? <>Assigned request: <span className="font-semibold text-slate-800">{assignedRequest.clientCompany}</span><br />{assignedRecord ? `Current reminder: ${assignedRecord.status}` : 'No reminder scheduled yet'}</> : 'Select a request to continue.'}
                </div>
                <Button className="mt-3 w-full" size="sm" onClick={() => { simulateReminder(assignedRequestId); markOnboardingStep('reminders'); }}><Send className="h-4 w-4" />Simulate reminder</Button>
                <p className="mt-2 text-center text-[10px] text-slate-500">Adds mock history only. No email will be sent.</p>
              </section>
            </aside>
          </div>
        )}
      </div>

      <Modal isOpen={Boolean(selectedRecord)} onClose={() => setSelectedRecord(null)} title="Email preview" description="This is a demo preview. No email will be sent." maxWidth="lg">
        {selectedRecord && (() => {
          const step = reminderTemplates.find((template) => template.id === templateAssignments[selectedRecord.requestId])?.steps.find((item) => item.enabled)
            || reminderTemplates[0]?.steps.find((item) => item.enabled);
          const values: Record<string, string> = {
            ...SAMPLE_VALUES,
            client_name: selectedRecord.clientName,
            company_name: selectedRecord.companyName,
            due_date: formatDate(requests.find((request) => request.id === selectedRecord.requestId)?.dueDate || selectedRecord.scheduledAt),
            document_list: requests.find((request) => request.id === selectedRecord.requestId)?.requirements.filter((requirement) => requirement.status !== 'approved').map((requirement) => requirement.title).join(', ') || 'your requested documents',
          };
          const replace = (value: string) => value.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => values[key] || `{{${key}}}`);
          return step ? <div className="space-y-3">
            <div className="rounded-xl border border-slate-200">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-500">To: {requests.find((request) => request.id === selectedRecord.requestId)?.clientEmail || 'client@example.com'}</div>
              <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800">{replace(step.subject)}</div>
              <div className="whitespace-pre-wrap px-4 py-4 text-sm leading-relaxed text-slate-600">{replace(step.body)}</div>
            </div>
            <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => { simulateReminder(selectedRecord.id); setSelectedRecord(null); }}>Simulate this reminder</Button></div>
          </div> : <p className="text-sm text-slate-500">No enabled steps are available in this template.</p>;
        })()}
      </Modal>

      <Modal isOpen={Boolean(historyRecord)} onClose={() => setHistoryRecord(null)} title="Reminder history" description={historyRecord?.clientName} maxWidth="md">
        {historyRecord && <div className="space-y-3">
          {historyRecord.history.length === 0 ? <div className="rounded-xl bg-slate-50 p-6 text-center"><History className="mx-auto h-6 w-6 text-slate-300" /><p className="mt-2 text-sm font-medium text-slate-700">No history yet</p><p className="mt-1 text-xs text-slate-500">Simulated actions will be recorded here.</p></div> : historyRecord.history.map((entry) => <div key={entry.id} className="flex gap-3 border-l-2 border-blue-200 pl-3">
            <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-800">{entry.event}</p><p className="mt-1 text-xs text-slate-500">{entry.detail}</p></div>
            <time className="shrink-0 text-[10px] text-slate-400">{formatDateTime(entry.timestamp)}</time>
          </div>)}
        </div>}
      </Modal>
    </AppShell>
  );
}

function KpiCard({ label, value, note, icon, tone }: { label: string; value: number; note: string; icon: React.ReactNode; tone: string }) {
  const tones: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-700',
    rose: 'bg-rose-50 text-rose-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  };
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between"><span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tones[tone]}`}>{icon}</span></div>
    <p className="mt-3 text-2xl font-black text-slate-900">{value}</p>
    <p className="mt-1 text-[10px] text-slate-500">{note}</p>
  </div>;
}

function StatusPill({ status }: { status: ReminderRecord['status'] }) {
  const styles: Record<ReminderRecord['status'], string> = {
    Scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
    'Simulated Sent': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paused: 'bg-amber-50 text-amber-700 border-amber-200',
    Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>{status}</span>;
}
