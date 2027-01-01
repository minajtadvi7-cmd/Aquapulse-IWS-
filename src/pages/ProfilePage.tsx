import { useState, type FormEvent } from 'react';
import { Save, LogOut } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { roleLabel } from '../components/StatusText';

export function ProfilePage() {
  const { user, updateUserProfile, logout } = useAquaPulse();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [municipality, setMunicipality] = useState(user?.municipality || '');
  const [assignedZone, setAssignedZone] = useState(user?.assignedZone || '');

  if (!user) return null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    await updateUserProfile({ name: name.trim(), phone: phone.trim(), municipality: municipality.trim(), assignedZone: assignedZone.trim() });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/avatar_engineer_1798786413765.jpg"
            alt={user.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border border-slate-200"
          />
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">{user.name}</h1>
            <div className="text-xs text-slate-500 font-mono">{user.email}</div>
            <div className="text-xs font-semibold text-teal-700 mt-1">{roleLabel(user.role)}</div>
          </div>
        </div>

        <button
          onClick={() => void logout()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900">Edit Profile Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Municipality / Organization</label>
            <input value={municipality} onChange={(e) => setMunicipality(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Zone</label>
            <input value={assignedZone} onChange={(e) => setAssignedZone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
        </div>

        <div className="pt-2 flex justify-between items-center text-xs text-slate-500">
          <span>Session mode: {user.authMode === 'firebase' ? 'Firebase Cloud Sync' : 'Local Demo Session'}</span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
