import { useState, useRef, useEffect } from 'react';
import { X, Camera, MapPin, Search, Trash2, Upload, Mic } from 'lucide-react';
import { SERVICES_DATA } from '../data/civicData';

const MULTI_REPORT_ISSUES = [
  {
    id: 'water-supply',
    title: 'Water supply or low pressure',
    department: 'Water Supply & Leakage',
    description: 'No water, low pressure or interrupted supply.',
    searchTerms: 'water supply shortage pressure pani paani پانی'
  },
  {
    id: 'water-leak',
    title: 'Water pipe leak or burst',
    department: 'Water Supply & Leakage',
    description: 'Leaking, damaged or burst water pipeline.',
    searchTerms: 'water leak leakage pipe burst pani paani leak پانی لیکیج'
  },
  {
    id: 'street-light',
    title: 'Street light outage',
    department: 'Street Lights & Power',
    description: 'Street light is broken or not working.',
    searchTerms: 'street light streetlight lamp dark band light kharab لائٹ اسٹریٹ لائٹ'
  },
  {
    id: 'power-fault',
    title: 'Local power or transformer fault',
    department: 'Street Lights & Power',
    description: 'Report a local transformer or public power fault.',
    searchTerms: 'electricity power transformer bijli light بجلی ٹرانسفارمر'
  },
  {
    id: 'garbage',
    title: 'Missed garbage collection',
    department: 'Waste & Sanitation',
    description: 'Garbage was not collected or needs pickup.',
    searchTerms: 'garbage trash waste rubbish collection kachra کچرا صفائی'
  },
  {
    id: 'blocked-drain',
    title: 'Blocked drain or sewer',
    department: 'Waste & Sanitation',
    description: 'Blocked street drain, sewer or overflowing water.',
    searchTerms: 'drain drainage sewer nala naali gutter نالی گٹر سیوریج'
  },
  {
    id: 'pothole',
    title: 'Pothole or damaged road',
    department: 'Roads & Public Parks',
    description: 'Road surface is broken or has a pothole.',
    searchTerms: 'pothole road broken street khadda sark کھڈا سڑک'
  },
  {
    id: 'footpath-park',
    title: 'Footpath or public park damage',
    department: 'Roads & Public Parks',
    description: 'Damaged footpath or public park needs maintenance.',
    searchTerms: 'footpath sidewalk park maintenance footpath پارک فٹ پاتھ'
  }
];

export default function ReportIssueModal({
  isOpen,
  onClose,
  t,
  defaultDept,
  defaultLocation,
  multiIssue = false,
  onSubmitTicket,
  onSubmitTickets
}) {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState(defaultDept || SERVICES_DATA[0].title);
  const [priority, setPriority] = useState('Normal');
  const [location, setLocation] = useState(defaultLocation || '');
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [issueSearch, setIssueSearch] = useState('');
  const [selectionError, setSelectionError] = useState('');
  const [gps, setGps] = useState('');
  const [details, setDetails] = useState('');
  const [photoUrl, setPhotoUrl] = useState(null);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const filteredIssues = MULTI_REPORT_ISSUES.filter((issue) =>
    `${issue.title} ${issue.description} ${issue.searchTerms}`
      .toLowerCase()
      .includes(issueSearch.trim().toLowerCase())
  );

  useEffect(() => {
    if (cameraOpen && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [cameraOpen]);

  useEffect(
    () => () => {
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      const recognition = recognitionRef.current;
      if (recognition) {
        recognition.onend = null;
        recognition.onerror = null;
        recognition.onresult = null;
        recognition.abort();
      }
    },
    []
  );

  if (!isOpen) return null;

  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraOpen(false);
    setCameraReady(false);
  };

  const handleClose = () => {
    stopCamera();
    stopVoiceInput();
    onClose();
  };

  const stopVoiceInput = () => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognitionRef.current = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.onresult = null;
      recognition.abort();
    }
    setListening(false);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input is supported in Chrome / Edge browsers.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;
    setListening(true);
    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setTitle((prev) => (prev ? `${prev} ${spokenText}` : spokenText));
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      alert('Voice input could not start. Please check microphone access and try again.');
    }
  };

  const handleOpenCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not available here. Please use Upload Photo instead.');
      return;
    }

    try {
      cameraStreamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      setCameraOpen(true);
    } catch (error) {
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setCameraError('Camera permission was denied. Allow camera access or use Upload Photo instead.');
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        setCameraError('No camera was found on this device. Please use Upload Photo instead.');
      } else {
        setCameraError('Could not open the camera. Please check camera access or use Upload Photo instead.');
      }
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video?.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    setPhotoUrl(canvas.toDataURL('image/jpeg', 0.9));
    stopCamera();
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(reader.result);
    reader.readAsDataURL(file);
    e.target.value = '';
    stopCamera();
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGps('24.8607° N, 67.0011° E');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps(`${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`);
      },
      () => {
        setGps('24.8607° N, 67.0011° E');
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!location.trim()) return;

    const sharedDetails = {
      priority,
      location: location.trim(),
      gps: gps || '24.8607° N, 67.0011° E',
      details: details.trim(),
      photoUrl
    };

    if (multiIssue) {
      if (selectedIssues.length < 2) {
        setSelectionError('Select at least two problems to create a multi-issue report.');
        return;
      }
      if (selectedIssues.some((issue) => !issue.department)) {
        setSelectionError('Choose a department for each custom problem.');
        return;
      }
      const submitted = await onSubmitTickets(selectedIssues.map((issue) => ({
        title: issue.title,
        department: issue.department,
        ...sharedDetails
      })));
      if (submitted === false) {
        setSelectionError('Could not submit these tickets. Please try again.');
        return;
      }
    } else {
      if (!title.trim()) return;
      const submitted = await onSubmitTicket({
        title: title.trim(),
        department,
        ...sharedDetails
      });
      if (submitted === false) {
        setSelectionError('Could not submit this ticket. Please try again.');
        return;
      }
    }

    setTitle('');
    setLocation('');
    setGps('');
    setDetails('');
    setPhotoUrl(null);
    setPriority('Normal');
    setSelectedIssues([]);
    setIssueSearch('');
    setSelectionError('');
    stopCamera();
    stopVoiceInput();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {multiIssue ? 'Submit Multiple Civic Issues' : t.modalTitle}
          </h3>
          <button type="button" onClick={handleClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className={`grid grid-cols-1 ${multiIssue ? '' : 'sm:grid-cols-2'} gap-3`}>
            {multiIssue ? (
              <fieldset className="sm:col-span-2">
                <legend className="block text-xs font-semibold text-slate-700 mb-2">
                  Search and select problems (at least two) · {selectedIssues.length} selected
                </legend>
                <p className="mb-2 text-[11px] leading-relaxed text-slate-500">
                  Each selected problem creates a separate ticket using the location, priority and details below.
                </p>
                <label className="mb-3 flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="sr-only">Search problems</span>
                  <input
                    type="search"
                    value={issueSearch}
                    onChange={(event) => setIssueSearch(event.target.value)}
                    placeholder="Search problems (e.g. pothole, water leak, garbage)"
                    className="w-full text-xs text-slate-900 outline-none"
                  />
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {filteredIssues.map((issue) => {
                    const checked = selectedIssues.some((selected) => selected.id === issue.id);
                    return (
                      <label
                        key={issue.id}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer ${
                          checked ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setSelectedIssues((current) => checked
                              ? current.filter((selected) => selected.id !== issue.id)
                              : [...current, issue]);
                            setSelectionError('');
                          }}
                          className="mt-0.5 accent-emerald-600"
                        />
                        <span>
                          <span className="block text-xs font-bold text-slate-800">{issue.title}</span>
                          <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">{issue.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {filteredIssues.length === 0 && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">No matching preset problem. Add your own description instead.</p>
                    {issueSearch.trim().length >= 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          const title = issueSearch.trim();
                          const exists = selectedIssues.some(
                            (issue) => issue.title.toLowerCase() === title.toLowerCase()
                          );
                          if (!exists) {
                            setSelectedIssues((current) => [
                              ...current,
                              {
                                id: `custom-${Date.now()}`,
                                title,
                                department: '',
                                description: 'Custom problem',
                                custom: true
                              }
                            ]);
                          }
                          setIssueSearch('');
                          setSelectionError('');
                        }}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        Add “{issueSearch.trim()}”
                      </button>
                    )}
                  </div>
                )}
                {selectedIssues.some((issue) => issue.custom) && (
                  <div className="mt-3 space-y-2">
                    {selectedIssues.filter((issue) => issue.custom).map((issue) => (
                      <div key={issue.id} className="flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-xs font-semibold text-slate-800">{issue.title}</span>
                        <select
                          value={issue.department}
                          onChange={(event) => {
                            setSelectedIssues((current) => current.map((selected) =>
                              selected.id === issue.id
                                ? { ...selected, department: event.target.value }
                                : selected
                            ));
                            setSelectionError('');
                          }}
                          aria-label={`Department for ${issue.title}`}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800"
                        >
                          <option value="">Choose department</option>
                          {SERVICES_DATA.map((service) => (
                            <option key={service.id} value={service.title}>{service.title}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
                {selectionError && <p role="alert" className="mt-2 text-xs text-rose-600">{selectionError}</p>}
              </fieldset>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department / Service</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {SERVICES_DATA.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority Level</label>
              <div className="grid grid-cols-3 gap-1.5">
                {['Normal', 'Urgent', 'Emergency'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPriority(lvl)}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      priority === lvl
                        ? lvl === 'Emergency'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : lvl === 'Urgent'
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!multiIssue && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Issue / Request Title</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Broken Street Light near Park Gate"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  aria-label="Speak issue title"
                  aria-pressed={listening}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    listening
                      ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                  title="Speak Issue Title"
                >
                  <Mic className="w-4 h-4" />
                  <span>{listening ? 'Listening...' : 'Speak'}</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Ward / Street / Location</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Sector 4-B, Street 12"
                className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={handleDetectGPS}
                className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer shrink-0"
                title="Detect GPS"
              >
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>GPS</span>
              </button>
            </div>
            {gps && <div className="text-[11px] font-mono text-emerald-700 mt-1">Pinned: {gps}</div>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Photo Evidence (Open Camera or Choose Image)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            {photoUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200">
                <img src={photoUrl} alt="Problem preview" className="w-full max-h-44 object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotoUrl(null)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white hover:bg-rose-600 cursor-pointer"
                  title="Remove Photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleOpenCamera}
                  className="py-4 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-600 hover:text-emerald-700 bg-slate-50 transition cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold">Take Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="py-4 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-600 hover:text-emerald-700 bg-slate-50 transition cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold">Upload Photo</span>
                </button>
              </div>
            )}
            {cameraError && <p role="alert" className="text-xs text-rose-600 mt-2">{cameraError}</p>}
            {cameraOpen && (
              <div className="mt-3 space-y-2">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  onCanPlay={() => setCameraReady(true)}
                  className="w-full max-h-64 rounded-xl bg-slate-900 object-contain"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    disabled={!cameraReady}
                    className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    Capture Photo
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Additional Details</label>
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the issue briefly..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              {multiIssue
                ? `Create ${selectedIssues.length} ${selectedIssues.length === 1 ? 'Ticket' : 'Tickets'}`
                : t.submitBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}