'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Check,
  CreditCard,
  ImagePlus,
  LockKeyhole,
  Palette,
  Settings2,
  Shield,
  UserRound,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';
import { DemoSettings, TeamMember } from '@/lib/types';

type SettingsTab = 'profile' | 'workspace' | 'branding' | 'team' | 'preferences';

const tabs: Array<{ id: SettingsTab; label: string; icon: typeof UserRound }> = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'workspace', label: 'Workspace', icon: Building2 },
  { id: 'branding', label: 'Branding', icon: Palette },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'preferences', label: 'Preferences', icon: Settings2 },
];

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    showToast,
    teamMembers,
    createTeamInvitation,
    updateTeamMemberRole,
    changePassword: updatePassword,
  } = useDocFlowStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [draft, setDraft] = useState<DemoSettings>(settings);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [invite, setInvite] = useState({ name: '', email: '', role: 'Accountant' as TeamMember['role'] });
  const [inviteLink, setInviteLink] = useState('');

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await updateSettings(draft);
    } catch (saveError) {
      showToast(saveError instanceof Error ? saveError.message : 'Could not save settings.', 'error');
    }
  };

  const readImage = (event: ChangeEvent<HTMLInputElement>, field: 'avatar' | 'logo') => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Choose an image file to use as a preview.', 'error');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Choose an image smaller than 2 MB.', 'error');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => showToast('Could not read that image. Try another file.', 'error');
    reader.onload = () => {
      const image = String(reader.result);
      setDraft((current) => field === 'avatar'
        ? { ...current, profile: { ...current.profile, avatar: image } }
        : { ...current, workspace: { ...current.workspace, logo: image } });
    };
    reader.readAsDataURL(file);
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (passwords.next.length < 8) {
      showToast('Use at least 8 characters for the new password.', 'error');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      showToast('The new passwords do not match.', 'error');
      return;
    }
    try {
      await updatePassword(passwords.current, passwords.next);
      setPasswords({ current: '', next: '', confirm: '' });
      showToast('Password updated securely.', 'success');
    } catch (passwordError) {
      showToast(passwordError instanceof Error ? passwordError.message : 'Could not change password.', 'error');
    }
  };

  const addTeamMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = invite.email.trim().toLowerCase();
    if (draft.team.some((member) => member.email.toLowerCase() === normalizedEmail)) {
      showToast('A team member with that email is already listed.', 'error');
      return;
    }
    try {
      const token = await createTeamInvitation(normalizedEmail, invite.role);
      const link = `${window.location.origin}/auth/invite?token=${encodeURIComponent(token)}`;
      setInviteLink(link);
      setDraft((current) => ({
        ...current,
        team: [...current.team, { id: `member-${Date.now()}`, ...invite, name: invite.name.trim(), email: normalizedEmail }],
      }));
      setInvite({ name: '', email: '', role: 'Accountant' });
      showToast('Invitation created. Send the secure invitation link to the staff member.', 'success');
    } catch (inviteError) {
      showToast(inviteError instanceof Error ? inviteError.message : 'Could not create invitation.', 'error');
    }
  };

  const changeRole = async (memberId: string, role: TeamMember['role']) => {
    setDraft((current) => ({
      ...current,
      team: current.team.map((member) => member.id === memberId ? { ...member, role } : member),
    }));
    try {
      await updateTeamMemberRole(memberId, role);
      showToast('Team member role updated.', 'success');
    } catch (roleError) {
      showToast(roleError instanceof Error ? roleError.message : 'Could not update role.', 'error');
    }
  };

  const setPreference = (key: keyof DemoSettings['preferences'], value: string | boolean) => {
    setDraft((current) => ({
      ...current,
      preferences: { ...current.preferences, [key]: value },
    }));
  };

  return (
    <AppShell title="Settings" subtitle="Manage your profile, workspace, team, and client-facing experience.">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return <button key={tab.id} onClick={() => setActiveTab(tab.id)} aria-current={activeTab === tab.id ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Icon className="h-4 w-4" />{tab.label}</button>;
            })}
          </nav>
          <Link href="/settings/billing" className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:self-auto"><CreditCard className="h-4 w-4" />Billing</Link>
        </div>

        {activeTab === 'profile' && (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <form onSubmit={save} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SettingsHeading title="Profile information" detail="Personal details shown to your team and clients." />
              <div className="flex items-center gap-4">
                <AvatarPreview image={draft.profile.avatar} name={draft.profile.name} />
                <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  Upload profile picture
                  <input type="file" accept="image/*" onChange={(event) => readImage(event, 'avatar')} className="sr-only" />
                </label>
                <span className="text-[10px] text-slate-400">PNG/JPG · max 2 MB</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Full name"><input required value={draft.profile.name} onChange={(event) => setDraft({ ...draft, profile: { ...draft.profile, name: event.target.value } })} className={inputStyle} /></FormField>
                <FormField label="Email address"><input required type="email" value={draft.profile.email} onChange={(event) => setDraft({ ...draft, profile: { ...draft.profile, email: event.target.value } })} className={inputStyle} /></FormField>
              </div>
              <div className="flex justify-end border-t border-slate-100 pt-4"><Button type="submit"><Check className="h-4 w-4" />Save profile</Button></div>
            </form>

            <form onSubmit={changePassword} className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SettingsHeading title="Password" detail="Reauthenticate and update the Supabase password." />
              <FormField label="Current password"><input required type="password" autoComplete="current-password" value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} className={inputStyle} /></FormField>
              <FormField label="New password"><input required minLength={8} type="password" autoComplete="new-password" value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} className={inputStyle} /></FormField>
              <FormField label="Confirm new password"><input required minLength={8} type="password" autoComplete="new-password" value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} className={inputStyle} /></FormField>
              <Button type="submit" variant="outline" className="w-full"><LockKeyhole className="h-4 w-4" />Update password</Button>
              <p className="text-[10px] leading-relaxed text-slate-400">Supabase Auth securely updates this account&apos;s password.</p>
            </form>
          </div>
        )}

        {activeTab === 'workspace' && (
          <form onSubmit={save} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <SettingsHeading title="Workspace details" detail="Firm information used in client-facing previews." />
            <div className="flex flex-wrap items-center gap-4">
              <LogoPreview image={draft.workspace.logo} name={draft.workspace.firmName} />
              <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><ImagePlus className="mr-1 inline h-4 w-4" />Upload firm logo<input type="file" accept="image/*" onChange={(event) => readImage(event, 'logo')} className="sr-only" /></label>
              <span className="text-[10px] text-slate-400">Preview only · max 2 MB</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Accounting firm name"><input required value={draft.workspace.firmName} onChange={(event) => setDraft({ ...draft, workspace: { ...draft.workspace, firmName: event.target.value } })} className={inputStyle} /></FormField>
              <FormField label="Phone number"><input type="tel" value={draft.workspace.phone} onChange={(event) => setDraft({ ...draft, workspace: { ...draft.workspace, phone: event.target.value } })} className={inputStyle} /></FormField>
              <FormField label="Business address"><input value={draft.workspace.address} onChange={(event) => setDraft({ ...draft, workspace: { ...draft.workspace, address: event.target.value } })} className={inputStyle} /></FormField>
              <FormField label="Website"><input type="url" value={draft.workspace.website} onChange={(event) => setDraft({ ...draft, workspace: { ...draft.workspace, website: event.target.value } })} className={inputStyle} /></FormField>
              <FormField label="Time zone"><select value={draft.workspace.timeZone} onChange={(event) => setDraft({ ...draft, workspace: { ...draft.workspace, timeZone: event.target.value } })} className={inputStyle}><option value="Europe/London">London (GMT/BST)</option><option value="Europe/Dublin">Dublin (GMT/IST)</option><option value="America/New_York">New York (ET)</option><option value="America/Los_Angeles">Los Angeles (PT)</option><option value="UTC">UTC</option></select></FormField>
              <FormField label="Default document deadline"><div className="flex items-center gap-2"><input type="number" min={1} max={90} required value={draft.workspace.defaultDeadline} onChange={(event) => setDraft({ ...draft, workspace: { ...draft.workspace, defaultDeadline: Number(event.target.value) } })} className={inputStyle} /><span className="text-xs text-slate-500">days</span></div></FormField>
            </div>
            <div className="flex justify-end border-t border-slate-100 pt-4"><Button type="submit"><Check className="h-4 w-4" />Save workspace</Button></div>
          </form>
        )}

        {activeTab === 'branding' && (
          <div className="grid gap-5 xl:grid-cols-2">
            <form onSubmit={save} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SettingsHeading title="Client-facing brand" detail="Set the visual style shown in portal and email previews." />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Primary brand color"><div className="flex h-10 items-center gap-3 rounded-lg border border-slate-200 px-2"><input type="color" value={draft.branding.primaryColor} onChange={(event) => setDraft({ ...draft, branding: { ...draft.branding, primaryColor: event.target.value } })} className="h-7 w-9 cursor-pointer border-0 bg-transparent" /><input value={draft.branding.primaryColor} onChange={(event) => setDraft({ ...draft, branding: { ...draft.branding, primaryColor: event.target.value } })} pattern="^#[0-9A-Fa-f]{6}$" className="w-full border-0 text-xs uppercase outline-none" /></div></FormField>
                <FormField label="Email signature"><textarea required rows={4} value={draft.branding.emailSignature} onChange={(event) => setDraft({ ...draft, branding: { ...draft.branding, emailSignature: event.target.value } })} className={inputStyle} /></FormField>
              </div>
              <div className="flex justify-end border-t border-slate-100 pt-4"><Button type="submit"><Check className="h-4 w-4" />Save branding</Button></div>
            </form>
            <div className="space-y-4">
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-4"><h2 className="text-sm font-bold text-slate-900">Client portal preview</h2><p className="mt-1 text-xs text-slate-500">Example view · no client upload is performed</p></div>
                <div className="bg-slate-50 p-5">
                  <div className="mx-auto max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="p-5 text-white" style={{ backgroundColor: draft.branding.primaryColor }}>
                      <LogoPreview image={draft.workspace.logo} name={draft.workspace.firmName} inverse />
                      <p className="mt-4 text-sm font-bold">Your documents, in one secure place</p><p className="mt-1 text-xs text-white/80">November 2026 bookkeeping</p>
                    </div>
                    <div className="space-y-3 p-4">{['Bank statements', 'Sales invoices', 'Expense receipts'].map((document) => <div key={document} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-xs"><span className="font-medium text-slate-700">{document}</span><span className="text-[10px] text-slate-400">Upload</span></div>)}</div>
                    <div className="px-4 pb-4"><div className="rounded-lg py-2 text-center text-xs font-semibold text-white" style={{ backgroundColor: draft.branding.primaryColor }}>Continue to portal</div></div>
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-xs font-bold text-slate-800">Email signature preview</h3><p className="mt-3 whitespace-pre-line border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">{draft.branding.emailSignature || 'Your signature will appear here.'}</p></section>
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5"><h2 className="text-sm font-bold text-slate-900">Team members</h2><p className="mt-1 text-xs text-slate-500">Organization members and server-enforced role permissions.</p></div>
              <div className="divide-y divide-slate-100">
                {teamMembers.map((member) => <div key={member.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{member.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><span><span className="block text-xs font-semibold text-slate-800">{member.name}</span><span className="mt-0.5 block text-[11px] text-slate-500">{member.email}</span></span></div>
                  <select value={member.role} onChange={(event) => changeRole(member.id, event.target.value as TeamMember['role'])} aria-label={`Role for ${member.name}`} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700">{(['Admin', 'Accountant', 'Viewer'] as TeamMember['role'][]).map((role) => <option key={role}>{role}</option>)}</select>
                </div>)}
              </div>
              <form onSubmit={save} className="flex justify-end border-t border-slate-100 p-4"><Button size="sm"><Check className="h-4 w-4" />Save roles</Button></form>
            </section>
            <aside className="space-y-4">
              <form onSubmit={addTeamMember} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900">Invite a teammate</h2>
                <p className="text-xs text-slate-500">Creates a staff invitation through the secure workspace RPC.</p>
                <FormField label="Name"><input required value={invite.name} onChange={(event) => setInvite({ ...invite, name: event.target.value })} className={inputStyle} /></FormField>
                <FormField label="Work email"><input required type="email" value={invite.email} onChange={(event) => setInvite({ ...invite, email: event.target.value })} className={inputStyle} /></FormField>
                <FormField label="Role"><select value={invite.role} onChange={(event) => setInvite({ ...invite, role: event.target.value as TeamMember['role'] })} className={inputStyle}>{(['Admin', 'Accountant', 'Viewer'] as TeamMember['role'][]).map((role) => <option key={role}>{role}</option>)}</select></FormField>
                <Button type="submit" className="w-full"><Users className="h-4 w-4" />Invite member</Button>
                {inviteLink && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                    <p className="text-[10px] font-bold text-blue-800">Secure invitation link</p>
                    <input readOnly value={inviteLink} onFocus={(event) => event.currentTarget.select()} className="mt-2 w-full rounded-lg border border-blue-200 bg-white px-2 py-2 text-[10px] text-slate-600" />
                  </div>
                )}
              </form>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800"><Shield className="h-4 w-4 text-slate-400" />Role permissions preview</h3>
                <div className="mt-3 space-y-3 text-[11px]">
                  <PermissionRow role="Admin" access="All settings, clients, requests, and team" />
                  <PermissionRow role="Accountant" access="Manage clients, requests, documents, and reminders" />
                  <PermissionRow role="Viewer" access="View clients, requests, and reports only" />
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'preferences' && (
          <form onSubmit={save} className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <SettingsHeading title="Workspace preferences" detail="Set sensible defaults for the team. Preferences are stored in this browser." />
            <div className="space-y-4">
              <SettingsToggle title="Enable reminder defaults" description="Preselect reminder sequences when preparing new document requests." checked={draft.preferences.reminderDefaults} onChange={(checked) => setPreference('reminderDefaults', checked)} />
              <SettingsToggle title="Email notification preference" description="Preference only. DocFlow demo does not connect to email services." checked={draft.preferences.emailNotifications} onChange={(checked) => setPreference('emailNotifications', checked)} />
              <SettingsToggle title="In-app notifications" description="Show updates in your workspace notification center." checked={draft.preferences.inAppNotifications} onChange={(checked) => setPreference('inAppNotifications', checked)} />
            </div>
            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <FormField label="Date format"><select value={draft.preferences.dateFormat} onChange={(event) => setPreference('dateFormat', event.target.value)} className={inputStyle}><option>DD MMM YYYY</option><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></FormField>
              <FormField label="Default accounting period"><select value={draft.preferences.accountingPeriod} onChange={(event) => setPreference('accountingPeriod', event.target.value)} className={inputStyle}><option>Monthly</option><option>Quarterly</option><option>Annual</option></select></FormField>
            </div>
            <div className="flex justify-end border-t border-slate-100 pt-4"><Button type="submit"><Check className="h-4 w-4" />Save preferences</Button></div>
          </form>
        )}
      </div>
    </AppShell>
  );
}

const inputStyle = 'mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

function SettingsHeading({ title, detail }: { title: string; detail: string }) {
  return <div><h2 className="text-base font-bold text-slate-900">{title}</h2><p className="mt-1 text-xs text-slate-500">{detail}</p></div>;
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-xs font-semibold text-slate-700">{label}{children}</label>;
}

function AvatarPreview({ image, name }: { image: string; name: string }) {
  return <div role="img" aria-label={`${name || 'Profile'} picture preview`} className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 bg-cover bg-center text-lg font-bold text-blue-700" style={image ? { backgroundImage: `url("${image}")` } : undefined}>{image ? null : name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>;
}

function LogoPreview({ image, name, inverse = false }: { image: string; name: string; inverse?: boolean }) {
  return <div className="flex items-center gap-2">
    {image ? <div role="img" aria-label={`${name} logo preview`} className="h-9 w-9 rounded-lg bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${image}")` }} /> : <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold ${inverse ? 'bg-white/15 text-white' : 'bg-blue-50 text-blue-700'}`}>{name.slice(0, 2).toUpperCase()}</div>}
    <span className={`text-xs font-semibold ${inverse ? 'text-white' : 'text-slate-800'}`}>{name || 'Your firm'}</span>
  </div>;
}

function SettingsToggle({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-100 p-4 hover:bg-slate-50">
    <span><span className="block text-xs font-semibold text-slate-800">{title}</span><span className="mt-1 block text-[11px] text-slate-500">{description}</span></span>
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 accent-blue-600" />
  </label>;
}

function PermissionRow({ role, access }: { role: string; access: string }) {
  return <div className="border-t border-slate-100 pt-2"><p className="font-semibold text-slate-700">{role}</p><p className="mt-0.5 leading-relaxed text-slate-500">{access}</p></div>;
}
