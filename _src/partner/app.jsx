// Concrete World — Star Rewards staff portal.
// Source file. Build with `npm run build`, which writes partner/app.js and partner/app.css.
import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import { Html5Qrcode } from 'html5-qrcode';

// These Firebase values are public identifiers, not secrets. Access to the data is
// controlled by the Firestore security rules in firestore.rules.
const firebaseConfig = {
    apiKey: "AIzaSyCWd1uN74HFElE2LgYWtLIoy-22FVXBNI0",
    authDomain: "concreteworld-rewards.firebaseapp.com",
    projectId: "concreteworld-rewards",
    storageBucket: "concreteworld-rewards.firebasestorage.app",
    messagingSenderId: "88740844050",
    appId: "1:88740844050:web:f5f0fe9a774995cb0a3ecb"
};

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});

// Random, hard-to-guess token suffix (crypto-strength, no look-alike characters)
const randomCode = (len = 8) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(len));
    return Array.from(bytes, b => chars[b % chars.length]).join('');
};

const Icon = ({ path, className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} dangerouslySetInnerHTML={{ __html: path }} />;
const Icons = {
    Menu: (p) => <Icon {...p} path='<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>' />,
    X: (p) => <Icon {...p} path='<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' />,
    Star: (p) => <Icon {...p} path='<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' />,
    QrCode: (p) => <Icon {...p} path='<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>' />,
    User: (p) => <Icon {...p} path='<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' />,
    Users: (p) => <Icon {...p} path='<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' />,
    LayoutDashboard: (p) => <Icon {...p} path='<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>' />,
    BarChart3: (p) => <Icon {...p} path='<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>' />,
    CheckCircle: (p) => <Icon {...p} path='<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>' />,
    XCircle: (p) => <Icon {...p} path='<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>' />,
    UserPlus: (p) => <Icon {...p} path='<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>' />,
    Building2: (p) => <Icon {...p} path='<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>' />,
    PaintBucket: (p) => <Icon {...p} path='<path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/>' />,
    AlertCircle: (p) => <Icon {...p} path='<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>' />,
    Search: (p) => <Icon {...p} path='<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>' />,
    MapPin: (p) => <Icon {...p} path='<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>' />,
    LogOut: (p) => <Icon {...p} path='<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>' />,
    Crown: (p) => <Icon {...p} path='<path d="m2 4 3 12h14l3-12-6 7-4-9-4 9-6-7z"/>' />,
    Wallet: (p) => <Icon {...p} path='<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>' />,
    TrendingUp: (p) => <Icon {...p} path='<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' />,
    Mail: (p) => <Icon {...p} path='<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' />,
    Truck: (p) => <Icon {...p} path='<path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><path d="M15 18H9"/><circle cx="17" cy="18" r="2"/>' />,
    Package: (p) => <Icon {...p} path='<path d="m16.5 9.4-9-5.19"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/>' />,
    Hammer: (p) => <Icon {...p} path='<path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25V7.86c0-.55-.45-1-1-1H14.14c-.83 0-1.64.32-2.25.94l-1.25 1.25c-1.22 1.22-3.2 1.22-4.42 0l-1.59-1.59c-1.21-1.21-1.21-3.19 0-4.41l1.6-1.6a2.12 2.12 0 0 1 3 0l8.69 8.69c.83.83.83 2.17 0 3 0 0 0 0 0 0Z"/>' />,
    HardHat: (p) => <Icon {...p} path='<path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6h0"/><path d="M14 6h0a6 6 0 0 1 6 6v3"/>' />,
    ArrowUpRight: (p) => <Icon {...p} path='<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>' />,
    ChevronDown: (p) => <Icon {...p} path='<path d="m6 9 6 6 6-6"/>' />,
    ChevronRight: (p) => <Icon {...p} path='<path d="m9 18 6-6-6-6"/>' />,
    ChevronUp: (p) => <Icon {...p} path='<path d="m18 15-6-6-6 6"/>' />,
    BadgeCheck: (p) => <Icon {...p} path='<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.78 4.78 4 4 0 0 1-6.74 0 4 4 0 0 1-4.78-4.77 2 2 0 0 1 0-2.36"/><path d="m9 12 2 2 4-4"/>' />,
    Plus: (p) => <Icon {...p} path='<path d="M5 12h14"/><path d="M12 5v14"/>' />,
    Download: (p) => <Icon {...p} path='<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>' />,
    Quote: (p) => <Icon {...p} path='<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/>' />,
    Phone: (p) => <Icon {...p} path='<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>' />,
    Camera: (p) => <Icon {...p} path='<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>' />,
    Lock: (p) => <Icon {...p} path='<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' />
};

const appId = 'default-app-id';

// --- APP CONTROLLER ---
function App() {
    const [user, setUser] = useState(undefined); // undefined = still checking
    useEffect(() => auth.onAuthStateChanged(u => setUser(u && !u.isAnonymous ? u : null)), []);

    if (user === undefined) {
        return <div className="min-h-screen bg-[#1A1C1E] flex items-center justify-center text-white font-bold">Loading…</div>;
    }
    if (!user) return <LoginPage />;
    return <StarRewardsApp user={user} onBack={() => auth.signOut()} />;
}

// --- LOGIN PAGE (Firebase email + password; staff accounts are created in the Firebase console) ---
function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const [info, setInfo] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setErr(''); setInfo(''); setBusy(true);
        try {
            await auth.signInWithEmailAndPassword(email.trim(), password);
        } catch (e2) {
            const code = e2 && e2.code;
            setErr(code === 'auth/too-many-requests'
                ? 'Too many attempts. Please wait a few minutes and try again.'
                : code === 'auth/network-request-failed'
                ? 'No internet connection. Please check and try again.'
                : 'Wrong email or password.');
            setPassword('');
        } finally { setBusy(false); }
    };

    const reset = async () => {
        setErr(''); setInfo('');
        if (!email.trim()) { setErr('Type your email above first.'); return; }
        try { await auth.sendPasswordResetEmail(email.trim()); } catch (_) { /* do not reveal whether the account exists */ }
        setInfo('If this email has a staff account, a reset link has been sent.');
    };

    return (
        <div className="min-h-screen bg-[#1A1C1E] flex items-center justify-center p-6 animate-float-up">
            <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-[#B08D57]"></div>
                <a href="/" className="absolute top-6 right-6 text-gray-400 hover:text-black" aria-label="Back to website"><Icons.X className="w-6 h-6"/></a>

                <svg width="56" height="56" viewBox="0 0 96 96" aria-hidden="true" className="mb-6"><path d="M74 26.1A34 34 0 1 0 74 69.9" fill="none" stroke="#1A1C1E" strokeWidth="7"/><rect x="38" y="38" width="20" height="20" fill="#B08D57"/></svg>

                <p className="text-xs font-bold tracking-[0.3em] uppercase text-[#5E6266] mb-2">Concrete World</p>
                <h1 className="text-3xl font-black mb-2">Staff Login</h1>
                <p className="text-gray-500 mb-8 font-medium">Sign in with your staff account to open the rewards dashboard.</p>

                <form onSubmit={handleLogin} className="space-y-4">
                    <label className="block">
                        <span className="block text-sm font-bold text-gray-600 mb-1">Email</span>
                        <input type="email" value={email} onChange={e => { setEmail(e.target.value); setErr(''); }} autoComplete="username" required autoFocus
                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-4 font-bold focus:outline-none focus:border-[#B08D57] transition-colors" />
                    </label>
                    <label className="block">
                        <span className="block text-sm font-bold text-gray-600 mb-1">Password</span>
                        <input type="password" value={password} onChange={e => { setPassword(e.target.value); setErr(''); }} autoComplete="current-password" required
                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-4 font-bold focus:outline-none focus:border-[#B08D57] transition-colors" />
                    </label>
                    {err && <p role="alert" className="text-red-600 text-sm font-bold text-center">{err}</p>}
                    {info && <p role="status" className="text-green-700 text-sm font-bold text-center">{info}</p>}
                    <button disabled={busy} className="w-full bg-[#1A1C1E] text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-black transition-transform active:scale-95 disabled:opacity-60">
                        {busy ? 'Signing in…' : 'Sign in'}
                    </button>
                    <button type="button" onClick={reset} className="w-full text-sm font-bold text-gray-500 hover:text-black">Forgot password?</button>
                </form>
            </div>
        </div>
    );
}

        /* ===================================================================
           PART 2: STAR REWARDS APP
           =================================================================== */
        function StarRewardsApp({ user, onBack }) {
            const [tab, setTab] = useState('scan');
            const [tokens, setTokens] = useState([]);
            const [painters, setPainters] = useState([]);
            const [loadErr, setLoadErr] = useState('');

            useEffect(() => {
                if(!user || !db) return;
                const onErr = (e) => setLoadErr(e && e.code === 'permission-denied'
                    ? 'This account is not allowed to use the rewards dashboard. Ask the owner to add your email to the staff list.'
                    : 'Could not load data. Check your internet connection.');
                const unsubT = db.collection('artifacts').doc(appId).collection('public').doc('data').collection('tokens').onSnapshot(s => { setLoadErr(''); setTokens(s.docs.map(d => ({id:d.id, ...d.data()}))); }, onErr);
                const unsubP = db.collection('artifacts').doc(appId).collection('public').doc('data').collection('painters').onSnapshot(s => setPainters(s.docs.map(d => ({id:d.id, ...d.data()}))), onErr);
                return () => { unsubT(); unsubP(); };
            }, [user]);

            return (
                <div className="min-h-screen bg-[#EDEAE4] pb-32 animate-float-up text-[#1A1C1E]">
                    <header className="sticky top-0 z-30 pt-4 px-4 pb-2 bg-[#EDEAE4]/95 backdrop-blur">
                        <div className="bg-[#1A1C1E] rounded-2xl p-4 shadow-xl flex justify-between items-center text-white border border-gray-800">
                            <div className="flex items-center gap-3">
                                <svg width="36" height="36" viewBox="0 0 96 96" aria-hidden="true"><path d="M74 26.1A34 34 0 1 0 74 69.9" fill="none" stroke="#EDEAE4" strokeWidth="7"/><rect x="38" y="38" width="20" height="20" fill="#B08D57"/></svg>
                                <div><h2 className="font-bold leading-none tracking-[0.3em] text-sm">CONCRETE WORLD</h2><p className="text-[10px] text-gray-400 font-bold uppercase">Portal</p></div>
                            </div>
                            <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition"><Icons.LogOut className="w-5 h-5 text-gray-400"/></button>
                        </div>
                    </header>

                    <main className="px-4 py-4">
                        {loadErr && <div role="alert" className="mb-4 bg-red-50 text-red-700 font-bold text-sm p-4 rounded-2xl">{loadErr}</div>}
                        {tab === 'scan' && <Scanner tokens={tokens} painters={painters} />}
                        {tab === 'painters' && <PaintersView tokens={tokens} painters={painters} />}
                        {tab === 'dash' && <Dashboard tokens={tokens} />}
                        {tab === 'reports' && <ReportsView tokens={tokens} />}
                    </main>

                    <div className="fixed bottom-6 left-6 right-6 z-40">
                        <div className="bg-[#1A1C1E] text-gray-400 rounded-3xl h-20 shadow-2xl flex justify-around items-center px-4 max-w-md mx-auto border border-gray-800">
                            <NavBtn active={tab==='scan'} onClick={()=>setTab('scan')} icon={Icons.QrCode} label="Scan" />
                            <NavBtn active={tab==='painters'} onClick={()=>setTab('painters')} icon={Icons.Users} label="Painters" />
                            <NavBtn active={tab==='dash'} onClick={()=>setTab('dash')} icon={Icons.LayoutDashboard} label="Dash" />
                            <NavBtn active={tab==='reports'} onClick={()=>setTab('reports')} icon={Icons.BarChart3} label="Stats" />
                        </div>
                    </div>
                </div>
            );
        }

        const NavBtn = ({active, onClick, icon:I, label}) => (
            <button onClick={onClick} className={`flex flex-col items-center gap-1 w-14 ${active?'text-white':'hover:text-gray-300'}`}>
                <div className={`p-2 rounded-xl transition-all ${active?'bg-[#1A1C1E] shadow-lg shadow-indigo-900/50':''}`}><I className="w-5 h-5"/></div>
                {active && <span className="text-[10px] font-bold">{label}</span>}
            </button>
        );

        // --- IMPROVED SCANNER (Auto-starts Camera) ---
        function Scanner({tokens, painters}) {
            const [view, setView] = useState('idle');
            const [input, setInput] = useState('');
            const [scanned, setScanned] = useState(null);
            const [error, setError] = useState('');
            const [form, setForm] = useState({p:'', s:'', a:''});
            const [pSearch, setPSearch] = useState('');
            const [showReg, setShowReg] = useState(false);
            const [showDrop, setShowDrop] = useState(false);
            const [cameraMode, setCameraMode] = useState(false);
            const areas = ['Aminagad','Sulibhavi','Kamatagi','Hungund','Ilkal','Bagalkot','Other'];
            const appId = 'default-app-id';

            useEffect(() => {
                let html5QrCode;
                if(cameraMode) {
                    html5QrCode = new Html5Qrcode("reader");
                    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
                    
                    html5QrCode.start(
                        { facingMode: "environment" }, 
                        config,
                        (decodedText) => {
                            setInput(decodedText);
                            setCameraMode(false);
                            html5QrCode.stop().catch(e=>console.log(e));
                        },
                        (errorMessage) => {}
                    ).catch(err => {
                        console.error("Error starting camera", err);
                        alert("Could not start camera. Please ensure you gave permission.");
                        setCameraMode(false);
                    });
                }
                return () => {
                    if (html5QrCode) {
                        html5QrCode.stop().then(() => html5QrCode.clear()).catch(err => console.log("Stop failed", err));
                    }
                };
            }, [cameraMode]);

            const scan = (e) => {
                e.preventDefault(); setError('');
                const t = tokens.find(k => k.id.toUpperCase() === input.trim().toUpperCase());
                if(!t) { setError('Invalid Code'); return; }
                setScanned(t); setView(t.status === 'redeemed' ? 'redeemed' : 'step1');
                setForm({p:'', s:'', a:''}); setPSearch('');
            };

            const redeem = async () => {
                await db.collection('artifacts').doc(appId).collection('public').doc('data').collection('tokens').doc(scanned.id).update({
                    status:'redeemed', painterName: form.p, siteName: form.s, area: form.a, redeemedAt: new Date().toISOString()
                });
                setScanned({...scanned, status:'redeemed', painterName: form.p});
                setView('success');
            };
            
            const getAmt = (id) => { id=id.toUpperCase(); if(id.includes('HALO400'))return 400; if(id.includes('200'))return 200; if(id.includes('100'))return 100; return 0; };
            const filteredPainters = painters.filter(p=>(p.name||'').toLowerCase().includes(pSearch.toLowerCase()));

            return (
                <div className="pb-20">
                    {showReg && <RegModal onClose={()=>setShowReg(false)} onReg={n=>{setForm({...form, p:n}); setPSearch(n); setShowReg(false);}} />}
                    
                    {/* Camera Modal */}
                    {cameraMode && (
                        <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4">
                            <h3 className="text-white font-bold mb-4">Scanning...</h3>
                            <div id="reader" className="bg-black w-full max-w-sm h-80 overflow-hidden rounded-xl border-2 border-[#1A1C1E]"></div>
                            <button onClick={()=>setCameraMode(false)} className="mt-8 bg-white/20 text-white px-8 py-3 rounded-full font-bold backdrop-blur-md">Close Camera</button>
                        </div>
                    )}

                    {view === 'idle' && (
                        <div className="trantor-card p-8 min-h-[50vh] flex flex-col justify-center text-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6"><Icons.QrCode className="w-8 h-8"/></div>
                            <h2 className="text-2xl font-bold">Scan Token</h2>
                            
                            <button onClick={()=>setCameraMode(true)} className="mt-6 w-full bg-[#1A1C1E] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-[#2C2F32] transition-transform active:scale-95">
                                <Icons.Camera className="w-5 h-5"/> Open Camera
                            </button>

                            <div className="relative flex py-5 items-center">
                                <div className="flex-grow border-t border-gray-200"></div>
                                <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-bold uppercase">Or Type Code</span>
                                <div className="flex-grow border-t border-gray-200"></div>
                            </div>

                            <form onSubmit={scan} className="space-y-4">
                                <input value={input} onChange={e=>setInput(e.target.value)} placeholder="HALO400-XXXX" className="trantor-input w-full p-4 text-center font-mono font-bold text-lg uppercase" />
                                <button className="w-full bg-[#1A1C1E] text-white py-4 rounded-xl font-bold">Verify Code</button>
                            </form>
                            {error && <div className="mt-4 text-red-500 font-bold bg-red-50 p-2 rounded">{error}</div>}
                        </div>
                    )}
                    
                    {view === 'redeemed' && (
                        <div className="trantor-card p-8 bg-red-50 border-2 border-red-100 text-center relative overflow-hidden">
                            <div className="absolute -top-5 -right-5 opacity-20 text-red-300"><Icons.XCircle className="w-48 h-48"/></div>
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow"><Icons.X className="w-10 h-10 text-red-600"/></div>
                            <h2 className="text-2xl font-black text-red-800">ALREADY REDEEMED</h2>
                            <p className="text-xs font-bold text-red-400 mb-6 uppercase tracking-widest">Do not pay</p>
                            <div className="bg-white/60 p-4 rounded-xl text-left text-sm space-y-2 mb-6">
                                <div className="flex justify-between"><span className="font-bold text-gray-500">By</span><b>{scanned.painterName}</b></div>
                                <div className="flex justify-between"><span className="font-bold text-gray-500">Date</span><b>{new Date(scanned.redeemedAt).toLocaleDateString()}</b></div>
                            </div>
                            <button onClick={()=>setView('idle')} className="w-full bg-red-700 text-white py-4 rounded-xl font-bold shadow-lg">Close</button>
                        </div>
                    )}

                    {view.startsWith('step') && (
                        <div className="fixed inset-0 z-50 bg-[#1A1C1E]/90 backdrop-blur-sm p-4 overflow-y-auto">
                            <div className="bg-white rounded-[2rem] p-6 max-w-md mx-auto mt-10 shadow-2xl relative">
                                <button onClick={()=>setView('idle')} className="absolute top-6 right-6"><Icons.X/></button>
                                <h2 className="text-2xl font-black mb-1">Redeem</h2>
                                <p className="text-sm text-gray-500 mb-6">Step {view.replace('step','')} of 3</p>
                                <div className="bg-gray-50 p-4 rounded-2xl mb-6 flex justify-between items-center">
                                    <div><p className="text-xs font-bold text-gray-400 uppercase">Value</p><p className="text-2xl font-black text-indigo-600">{getAmt(scanned.id)} RS</p></div>
                                    <div className="text-right"><p className="font-bold text-sm">{scanned.productName}</p><p className="font-mono text-xs text-gray-400">{scanned.id}</p></div>
                                </div>
                                {view === 'step1' && (
                                    <>
                                        <div className="relative mb-4">
                                            <input value={pSearch} onChange={e=>{setPSearch(e.target.value); setForm({...form, p:e.target.value}); setShowDrop(true);}} onFocus={()=>setShowDrop(true)} className="trantor-input w-full p-4 pl-10 font-bold" placeholder="Search Painter..." autoFocus />
                                            <Icons.Search className="w-4 h-4 text-gray-400 absolute left-4 top-5"/>
                                            {showDrop && (
                                                <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-xl shadow-xl max-h-48 overflow-y-auto z-50">
                                                    <div className="p-2 border-b"><button onClick={()=>{setShowReg(true); setShowDrop(false);}} className="w-full p-3 bg-black text-white font-bold text-sm flex items-center justify-center gap-2"><Icons.UserPlus className="w-4 h-4"/> New Painter</button></div>
                                                    {filteredPainters.map(p=>(
                                                        <div key={p.id} onClick={()=>{setForm({...form, p:p.name}); setPSearch(p.name); setShowDrop(false);}} className="p-3 border-b hover:bg-gray-50 cursor-pointer font-bold text-sm">{p.name} <span className="text-xs text-gray-400 font-normal">({p.place})</span></div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <button onClick={()=>form.p && setView('step2')} disabled={!form.p} className="w-full bg-black text-white py-4 rounded-xl font-bold">Next</button>
                                    </>
                                )}
                                {view === 'step2' && (
                                    <div className="grid grid-cols-2 gap-3">
                                        {['Aminagad','Sulibhavi','Kamatagi','Hungund','Ilkal','Bagalkot','Other'].map(a=><button key={a} onClick={()=>{setForm({...form, a}); setView('step3');}} className="p-4 border rounded-xl font-bold text-sm hover:bg-indigo-50 text-left">{a}</button>)}
                                    </div>
                                )}
                                {view === 'step3' && (
                                    <>
                                        <div className="flex gap-2 mb-4"><span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold">{form.p}</span><span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">{form.a}</span></div>
                                        <input value={form.s} onChange={e=>setForm({...form, s:e.target.value})} className="trantor-input w-full p-4 font-bold mb-6" placeholder="Site / Owner Name" autoFocus />
                                        <button onClick={redeem} disabled={!form.s} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-xl">Confirm</button>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                    {view === 'success' && (
                        <div className="trantor-card bg-[#1A1C1E] text-white p-10 text-center flex flex-col items-center justify-center min-h-[50vh]">
                            <div className="w-20 h-20 bg-[#D8D4CB] rounded-full flex items-center justify-center text-black mb-6 animate-bounce"><Icons.CheckCircle className="w-10 h-10"/></div>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Total Amount Redeemed</p>
                            <h1 className="text-5xl font-black mb-8 text-[#D8D4CB]">{getAmt(scanned.id)} RS</h1>
                            <button onClick={()=>setView('idle')} className="w-full bg-white text-black py-4 rounded-xl font-bold">Scan Next</button>
                        </div>
                    )}
                </div>
            );
        }

        function PaintersView({ tokens, painters }) {
            const getAmt = (id) => { id=(id||'').toUpperCase(); if(id.includes('HALO400'))return 400; if(id.includes('AURUS200'))return 200; if(id.includes('PIXA100'))return 100; if(id.includes('400'))return 400; if(id.includes('200'))return 200; if(id.includes('100'))return 100; return 0; };
            const stats = useMemo(() => {
                const s = {};
                painters.forEach(p => { if(p.name) s[p.name] = { ...p, total:0, count:0 }; });
                tokens.filter(t=>t.status==='redeemed'&&t.painterName).forEach(t => {
                    const n = t.painterName;
                    if(!s[n]) s[n] = { name:n, place:'Unknown', total:0, count:0 };
                    s[n].total += getAmt(t.id);
                    s[n].count++;
                });
                return Object.values(s).sort((a,b)=>b.total - a.total);
            }, [tokens, painters]);

            const grandTotal = stats.reduce((acc, curr) => acc + curr.total, 0);
            const top3 = stats.slice(0,3);

            return (
                <div className="pb-20 space-y-4">
                    <div className="flex justify-between items-end px-2">
                        <div><h2 className="text-2xl font-bold">Painters</h2><p className="text-xs text-gray-500 font-bold">Total Payout: <span className="text-[#1A1C1E]">₹{grandTotal.toLocaleString()}</span></p></div>
                        <div className="bg-white px-3 py-1 rounded-lg border text-xs font-bold flex gap-2 items-center"><Icons.Users className="w-3 h-3"/> {stats.length}</div>
                    </div>
                    {top3.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 items-end mb-4 px-2">
                            {top3[1] && <div className="flex flex-col items-center"><div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold">{top3[1].name.charAt(0)}</div><p className="text-xs font-bold mt-1">{top3[1].name.split(' ')[0]}</p><p className="text-[10px]">₹{top3[1].total}</p><div className="h-16 w-full bg-gray-200 rounded-t-xl mt-1"></div></div>}
                            {top3[0] && <div className="flex flex-col items-center"><Icons.Crown className="w-4 h-4 text-yellow-500 mb-1"/><div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center font-bold border-2 border-yellow-400">{top3[0].name.charAt(0)}</div><p className="text-xs font-bold mt-1">{top3[0].name.split(' ')[0]}</p><p className="text-[10px] font-black text-[#1A1C1E]">₹{top3[0].total}</p><div className="h-24 w-full bg-yellow-100 rounded-t-xl mt-1"></div></div>}
                            {top3[2] && <div className="flex flex-col items-center"><div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center font-bold">{top3[2].name.charAt(0)}</div><p className="text-xs font-bold mt-1">{top3[2].name.split(' ')[0]}</p><p className="text-[10px]">₹{top3[2].total}</p><div className="h-12 w-full bg-orange-100 rounded-t-xl mt-1"></div></div>}
                        </div>
                    )}
                    <div className="space-y-3">
                        {stats.map((p, i) => (
                            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border flex justify-between items-center">
                                <div className="flex gap-3 items-center">
                                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center font-bold text-[#1A1C1E]">{p.name.charAt(0)}</div>
                                    <div><h4 className="font-bold text-sm">{p.name}</h4><p className="text-[10px] text-gray-400">{p.place} • {p.count} Tkn</p></div>
                                </div>
                                <div className="font-black text-[#1A1C1E]">₹{p.total.toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        function Dashboard({ tokens }) {
            const [showGen, setShowGen] = useState(false);
            const [qty, setQty] = useState(10);
            const [type, setType] = useState('HALO400');
            const getAmt = (id) => id.includes('400')?400:id.includes('200')?200:100;
            const appId = 'default-app-id';
            
            const generate = async (e) => {
                e.preventDefault();
                const batch = db.batch();
                let csv = "Token ID\n";
                for(let i=0; i<qty; i++) {
                    const id = `${type}-${randomCode(8)}`;
                    const ref = db.collection('artifacts').doc(appId).collection('public').doc('data').collection('tokens').doc(id);
                    batch.set(ref, { id, productName: type.includes('HALO')?'Halo Emulsion':type.includes('AURUS')?'Aurus Emulsion':'Pixa', status: 'new', rewardAmount: parseInt(type.match(/\d+/)[0]) });
                    csv += `${id}\n`;
                }
                await batch.commit();
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = `TOKENS_${type}_${new Date().toISOString()}.csv`; a.click();
                setShowGen(false);
            };

            return (
                <div className="pb-20 space-y-4">
                    <div className="flex justify-between items-center px-2">
                        <h2 className="text-2xl font-bold">History</h2>
                        <button onClick={()=>setShowGen(true)} className="bg-[#1A1C1E] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2"><Icons.Plus className="w-4 h-4"/> Generate</button>
                    </div>
                    <div className="space-y-3">
                        {tokens.slice(0,10).map(t=>(
                            <div key={t.id} className="dropify-card p-4 flex justify-between items-center">
                                <div className="flex gap-3 items-center">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.status==='redeemed'?'bg-[#D8D4CB] text-black':'bg-gray-100 text-gray-400'}`}>{t.status==='redeemed'?<Icons.CheckCircle className="w-5 h-5"/>:<Icons.Package className="w-5 h-5"/>}</div>
                                    <div><p className="font-bold text-sm text-[#1A1C1E]">{t.id}</p><p className="text-[10px] font-bold text-gray-400 uppercase">{t.status}</p></div>
                                </div>
                                <div className="text-right"><p className="font-black text-[#1A1C1E]">₹{getAmt(t.id)}</p><p className="text-[10px] font-bold text-gray-400">{t.painterName ? t.painterName.split(' ')[0] : '-'}</p></div>
                            </div>
                        ))}
                    </div>
                    {showGen && (
                        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
                            <div className="bg-white rounded-3xl p-6 w-full max-w-sm">
                                <h3 className="font-bold text-xl mb-4">Generate Tokens</h3>
                                <form onSubmit={generate} className="space-y-4">
                                    <select className="trantor-input w-full p-3 font-bold" value={type} onChange={e=>setType(e.target.value)}>
                                        <option value="HALO400">HALO 20L (400 Rs)</option>
                                        <option value="HALO200">HALO 10L (200 Rs)</option>
                                        <option value="AURUS200">AURUS 20L (200 Rs)</option>
                                        <option value="AURUS100">AURUS 10L (100 Rs)</option>
                                        <option value="PIXA200">PIXA 20L (200 Rs)</option>
                                        <option value="PIXA100">PIXA 10L (100 Rs)</option>
                                    </select>
                                    <input type="number" className="trantor-input w-full p-3 font-bold" value={qty} onChange={e=>setQty(e.target.value)} min="1" max="100"/>
                                    <button className="w-full bg-[#1A1C1E] text-white py-3 rounded-xl font-bold">Generate</button>
                                    <button type="button" onClick={()=>setShowGen(false)} className="w-full text-gray-500 font-bold text-sm">Cancel</button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        function ReportsView({ tokens }) {
            const redeemed = tokens.filter(t=>t.status==='redeemed');
            const total = redeemed.reduce((acc,t)=>acc+(t.rewardAmount||(t.id.includes('400')?400:t.id.includes('200')?200:100)),0);
            const brands = { Halo:0, Aurus:0, Pixa:0 };
            redeemed.forEach(t=>{ const id=(t.id||'').toUpperCase(); if(id.includes('HALO')) brands.Halo++; else if(id.includes('AURUS')) brands.Aurus++; else if(id.includes('PIXA')) brands.Pixa++; });
            
            return (
                <div className="space-y-4 animate-float-up pb-20">
                    <div className="flex justify-between items-end px-2"><h2 className="text-2xl font-bold">Analytics</h2></div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="dropify-purple-card p-4 shadow-lg shadow-indigo-200">
                            <p className="text-indigo-200 text-[10px] font-bold uppercase mb-1">Payout</p><h3 className="text-2xl font-black">₹{(total/1000).toFixed(1)}k</h3>
                        </div>
                        <div className="dropify-card p-4 flex flex-col justify-between">
                            <div className="w-8 h-8 bg-[#D8D4CB] rounded-lg flex items-center justify-center mb-2"><Icons.Users className="w-4 h-4"/></div>
                            <div><p className="text-gray-400 text-[10px] font-bold uppercase">Painters</p><h3 className="text-xl font-bold">{new Set(redeemed.map(t=>t.painterName)).size}</h3></div>
                        </div>
                    </div>
                    <div className="dropify-card p-5">
                        <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Icons.BarChart3 className="w-4 h-4"/> Brand Sales</h3>
                        <div className="space-y-4">
                            {Object.entries(brands).map(([b,c]) => {
                                const max = Math.max(...Object.values(brands), 1);
                                return (
                                    <div key={b}>
                                        <div className="flex justify-between text-xs font-bold mb-1"><span>{b}</span><span className="text-gray-400">{c}</span></div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-1000 bg-[#1A1C1E]" style={{width:`${(c/max)*100}%`}}></div></div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            );
        }

        function RegModal({onClose, onReg}) {
            const [f, setF] = useState({name:'', mobile:'', place:'', pan:''});
            const appId = 'default-app-id';
            const sub = async (e) => { e.preventDefault(); await db.collection('artifacts').doc(appId).collection('public').doc('data').collection('painters').add({...f, joinedAt: new Date().toISOString()}); onReg(f.name); };
            return (
                <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-sm">
                        <div className="flex justify-between mb-4"><h3 className="font-bold text-xl">New Painter</h3><button onClick={onClose}><Icons.X/></button></div>
                        <form onSubmit={sub} className="space-y-3">
                            <input className="trantor-input w-full p-3 font-bold" placeholder="Name" value={f.name} onChange={e=>setF({...f, name:e.target.value})} required autoFocus />
                            <input className="trantor-input w-full p-3 font-bold" placeholder="Mobile" value={f.mobile} onChange={e=>setF({...f, mobile:e.target.value})} required />
                            <input className="trantor-input w-full p-3 font-bold" placeholder="Place" value={f.place} onChange={e=>setF({...f, place:e.target.value})} required />
                            <button className="w-full bg-black text-white py-3 rounded-xl font-bold mt-2">Save</button>
                        </form>
                    </div>
                </div>
            );
        }

        const root = createRoot(document.getElementById('root'));
        root.render(<App />);

