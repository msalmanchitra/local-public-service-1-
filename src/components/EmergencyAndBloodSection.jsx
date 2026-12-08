import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Phone,
  Copy,
  Droplets,
  MapPin,
  MessageCircle,
  Pill,
  Clock
} from 'lucide-react';

const EMERGENCY_NUMBERS = [
  { name: 'Police Emergency', number: '15', desc: 'Rapid Patrol & Security', badge: '24/7 Active' },
  { name: 'Rescue & Ambulance', number: '1122', desc: 'Medical & Trauma Response', badge: 'Avg 7 min' },
  { name: 'Fire Brigade', number: '16', desc: 'Fire & Hazard Control', badge: '24/7 Active' },
  { name: 'Civic Water & Power', number: '1339', desc: 'Municipal Fault Helpline', badge: 'Toll Free' }
];

const BLOOD_DONORS = [
  { id: 1, name: 'Bilal Raza', group: 'O+', area: 'Korangi Sector 4-B', phone: '0300-2211998', lastDonated: '4 months ago' },
  { id: 2, name: 'Sanaullah Khan', group: 'A+', area: 'Gulshan Block 7', phone: '0321-4455882', lastDonated: '5 months ago' },
  { id: 3, name: 'Hamza Tariq', group: 'B+', area: 'Nazimabad No. 3', phone: '0333-9988112', lastDonated: '6 months ago' },
  { id: 4, name: 'Zainab Ali', group: 'O-', area: 'Clifton Block 2', phone: '0345-1122334', lastDonated: '5 months ago' },
  { id: 5, name: 'Kamran Siddiqui', group: 'AB+', area: 'PECHS Block 6', phone: '0312-7766554', lastDonated: '4 months ago' }
];

const MEDICAL_24_7 = [
  { id: 'M1', name: 'City Care 24/7 Pharmacy & Oxygen', area: 'Near Civil Hospital', phone: '0321-8899001' },
  { id: 'M2', name: 'Shifa Life-Saving Medical Store', area: 'Main Boulevard, Sector 2', phone: '0345-7788990' }
];

export default function EmergencyAndBloodSection({ onNotify }) {
  const [selectedGroup, setSelectedGroup] = useState('All');
  const bloodGroups = ['All', 'O+', 'A+', 'B+', 'AB+', 'O-'];

  const filteredDonors = useMemo(() => {
    if (selectedGroup === 'All') return BLOOD_DONORS;
    return BLOOD_DONORS.filter((d) => d.group === selectedGroup);
  }, [selectedGroup]);

  const copyNumber = (num) => {
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(num);
    } catch {
      // ignore
    }
    onNotify?.(`Copied helpline ${num} to clipboard`);
  };

  return (
    <section id="emergency" className="py-14 px-4 sm:px-6 bg-rose-50/50 border-t border-rose-100">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Part 1: 24/7 Emergency Helplines */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ShieldAlert className="w-7 h-7 text-rose-600" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              24/7 Emergency & Helpline Directory
            </h2>
          </div>
          <p className="text-slate-600 mb-6 text-sm sm:text-base">
            Instant one-tap helplines and verified local emergency response units.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EMERGENCY_NUMBERS.map((item) => (
              <div
                key={item.number}
                className="bg-white rounded-2xl p-5 border border-rose-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                      {item.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyNumber(item.number)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Copy Number"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-3xl font-black text-slate-900 tracking-tight">{item.number}</div>
                  <div className="font-bold text-slate-800 mt-1">{item.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                </div>

                <a
                  href={`tel:${item.number}`}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {item.number}</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Part 2: Blood Donor & 24/7 Medical Store Finder */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Blood Donors */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-rose-200 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-rose-600" />
                <h3 className="text-lg font-bold text-slate-900">Verified Local Blood Donors</h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {bloodGroups.map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setSelectedGroup(bg)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                      selectedGroup === bg
                        ? 'bg-rose-600 text-white'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredDonors.map((donor) => (
                <div
                  key={donor.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-xs font-black">
                        {donor.group}
                      </span>
                      <span className="font-bold text-slate-900 text-sm">{donor.name}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {donor.area}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Eligible • {donor.lastDonated}</div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <a
                      href={`tel:${donor.phone}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" /> Call
                    </a>
                    <a
                      href={`https://wa.me/${donor.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                        `Salam ${donor.name}, emergency mein ${donor.group} blood ki zaroorat hai.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" /> Msg
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 24/7 Medical Stores */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-rose-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Pill className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-slate-900">24/7 Open Pharmacies</h3>
              </div>

              <div className="space-y-3">
                {MEDICAL_24_7.map((med) => (
                  <div key={med.id} className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                    <div className="font-bold text-slate-900 text-sm">{med.name}</div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {med.area}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-emerald-200/60">
                      <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Open 24 Hours
                      </span>
                      <a
                        href={`tel:${med.phone}`}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Call Now
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}