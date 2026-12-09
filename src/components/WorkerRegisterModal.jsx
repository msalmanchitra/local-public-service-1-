import { useState } from 'react';
import { Camera, X } from 'lucide-react';

const SKILLS = [
  'Plumbing',
  'Electrical',
  'Carpentry',
  'Painting',
  'Cleaning',
  'Appliance Repair',
  'Other'
];

export default function WorkerRegisterModal({ isOpen, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [skill, setSkill] = useState(SKILLS[0]);
  const [customSkill, setCustomSkill] = useState('');
  const [area, setArea] = useState('');
  const [experience, setExperience] = useState('');
  const [fee, setFee] = useState('');
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
        setError('');
      }
    };
    reader.onerror = () => setError('Could not read this photo. Please try another file.');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const selectedSkill = skill === 'Other' ? customSkill.trim() : skill;
    if (!selectedSkill) {
      setError('Enter your skill to continue.');
      return;
    }

    const saved = await onSubmit({
      id: `worker-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name: name.trim(),
      phone: phone.trim(),
      skill: selectedSkill,
      area: area.trim(),
      experience: Number(experience),
      fee: Number(fee),
      photo,
      status: 'pending',
      submittedAt: new Date().toISOString()
    });

    if (!saved) {
      setError('Unable to save your application. Try a smaller photo or free some browser storage.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Join as a Worker</h2>
            <p className="mt-1 text-xs text-slate-500">Your profile will be public after admin approval.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close registration" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700">
              Full name
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Your name"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Phone number
              <input
                required
                type="tel"
                pattern="[0-9+() -]{7,20}"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="+92 300 1234567"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Skill
              <select
                value={skill}
                onChange={(event) => setSkill(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SKILLS.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
            {skill === 'Other' && (
              <label className="text-xs font-semibold text-slate-700">
                Describe your skill
                <input
                  required
                  value={customSkill}
                  onChange={(event) => setCustomSkill(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. Solar panel installation"
                />
              </label>
            )}
            <label className="text-xs font-semibold text-slate-700">
              City / area
              <input
                required
                value={area}
                onChange={(event) => setArea(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. Gulshan-e-Iqbal, Karachi"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Experience (years)
              <input
                required
                type="number"
                min="0"
                max="60"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. 5"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Expected fee (PKR)
              <input
                required
                type="number"
                min="0"
                value={fee}
                onChange={(event) => setFee(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. 1500"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700" htmlFor="worker-photo">Profile photo (optional)</label>
            <div className="mt-2 flex items-center gap-3">
              <label htmlFor="worker-photo" className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Camera className="h-4 w-4 text-emerald-600" />
                Choose photo
              </label>
              <input id="worker-photo" type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
              {photo && <img src={photo} alt="Worker profile preview" className="h-12 w-12 rounded-full border border-slate-200 object-cover" />}
              <span className="text-[11px] text-slate-500">Maximum file size: 2 MB</span>
            </div>
          </div>

          <p className="rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
            Phone number and area will be visible publicly only after your profile is approved.
          </p>
          {error && <p role="alert" className="text-xs font-medium text-rose-700">{error}</p>}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
              Submit for approval
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
