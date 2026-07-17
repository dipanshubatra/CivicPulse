import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import LandingNavbar from '../components/LandingNavbar';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Check,
  AlertCircle,
  MessageSquare,
  Search,
  FileText,
  ChevronRight,
  Info,
  ExternalLink,
  Sparkles,
  User,
  ThumbsUp,
  Activity,
  ArrowRight
} from 'lucide-react';

/* ── Types & Interfaces ────────────────────────────────────────────────── */
interface WardOffice {
  code: string;
  name: string;
  officer: string;
  phone: string;
  email: string;
  status: 'Open' | 'Closed';
  hours: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
}

interface Suggestion {
  keywords: string[];
  title: string;
  snippet: string;
}

/* ── Mock Data & Constants ─────────────────────────────────────────────── */
const WARD_OFFICES: WardOffice[] = [
  { code: 'ward_01', name: 'Delhi Central Ward', officer: 'Harish Mehta', phone: '+91 11 2341 0921', email: 'ward1.delhi@civicpulse.org', status: 'Open', hours: '09:00 - 17:00' },
  { code: 'ward_02', name: 'Dwarka Sector 06 Ward', officer: 'Priyanka Sen', phone: '+91 11 2808 4124', email: 'ward2.dwarka@civicpulse.org', status: 'Open', hours: '09:00 - 17:00' },
  { code: 'ward_03', name: 'Noida Hub Office', officer: 'Rajesh Kumar', phone: '+91 120 422 1894', email: 'ward3.noida@civicpulse.org', status: 'Closed', hours: '09:00 - 17:00' },
  { code: 'ward_04', name: 'Gurugram Ops Ward', officer: 'Amit Sharma', phone: '+91 124 492 8812', email: 'ward4.gurugram@civicpulse.org', status: 'Open', hours: '08:30 - 16:30' },
  { code: 'ward_05', name: 'Rohini Dispatch Unit', officer: 'Sanjay Dutt', phone: '+91 11 2704 0019', email: 'ward5.rohini@civicpulse.org', status: 'Open', hours: '09:00 - 17:00' }
];

const AUTO_SUGGESTIONS: Suggestion[] = [
  {
    keywords: ['pothole', 'duplicate', 'merge', 'distance'],
    title: 'Duplicate incident merging criteria',
    snippet: 'Our deduplication agents automatically merge similar incident reports reported within 100 meters to keep ward dispatch lines clear.'
  },
  {
    keywords: ['api', 'key', 'sandbox', 'limit', 'rate'],
    title: 'API rate limits and Sandbox keys',
    snippet: 'Sandbox keys (prefixed with cp_test_) are limited to 30 requests per minute. Contact us to request Production keys supporting up to 1000 requests/min.'
  },
  {
    keywords: ['points', 'reputation', 'score', 'trust'],
    title: 'Earning user reputation points',
    snippet: 'You earn points for verified reports (+50 pts), validating nearby active pins (+20 pts), and verifying completed fixes (+30 pts).'
  },
  {
    keywords: ['exif', 'metadata', 'coordinates', 'privacy'],
    title: 'EXIF metadata scrubbing and privacy',
    snippet: 'CivicPulse strips EXIF metadata (camera models, owners) and coordinates are converted to geohash bounding grids for security.'
  }
];

const PRE_MADE_CHAT_QUESTIONS = [
  'How do I increase my API rate limit?',
  'Why did my reported incident get merged?',
  'How are my private coordinates secured?'
];

export default function Contact() {
  /* ── State ───────────────────────────────────────────────────────────── */
  const [activeTab, setActiveTab] = useState<'form' | 'chat' | 'directory'>('form');

  // Escalation Form States
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formWard, setFormWard] = useState('ward_01');
  const [formCategory, setFormCategory] = useState('inquiry');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketSubmitted, setTicketSubmitted] = useState(false);

  // Chat Simulator States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_1',
      sender: 'agent',
      text: 'Hello! I am the CivicPulse Support Agent. How can I help you navigate coordinates, API tiers, or duplicate reports today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAgentTyping, setIsAgentTyping] = useState(false);

  // Ward Directory State
  const [directorySearch, setDirectorySearch] = useState('');

  /* ── Handlers ────────────────────────────────────────────────────────── */
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setTicketSubmitted(true);
      
      // Reset form fields
      setFormName('');
      setFormEmail('');
      setFormSubject('');
      setFormMessage('');
    }, 2000);
  };

  const handleSendChatMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `user_msg_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsAgentTyping(true);

    // Simulate Agent Reply
    setTimeout(() => {
      setIsAgentTyping(false);
      let replyText = "I'm sorry, I didn't quite capture that context. Can you select one of our pre-made topics or ask about 'API rate limits' or 'incident duplicates'?";

      const query = text.toLowerCase();
      if (query.includes('api') || query.includes('rate') || query.includes('limit')) {
        replyText = "Sandbox credentials support 30 requests/min. To unlock higher limits, please submit a developer ticket selecting the 'Developer Tier Limit' category.";
      } else if (query.includes('duplicate') || query.includes('merge') || query.includes('similar')) {
        replyText = "Incidents uploaded within 100 meters of an active hazard are merged automatically. Subsequent complaints on the same hazard are recorded as upvotes to increase priorities.";
      } else if (query.includes('coordinate') || query.includes('privacy') || query.includes('gps')) {
        replyText = "We strip EXIF headers immediately upon uploading images. Exact coordinates are stored as 12-char geohashes in compliance with GDPR safety guidelines.";
      }

      const agentMsg: ChatMessage = {
        id: `agent_msg_${Date.now()}`,
        sender: 'agent',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, agentMsg]);
    }, 1500);
  };

  /* ── Calculations ────────────────────────────────────────────────────── */
  // Auto suggestions based on subject/message typing
  const matchedSuggestions = useMemo(() => {
    const combinedInput = `${formSubject} ${formMessage}`.toLowerCase();
    if (!combinedInput.trim()) return [];

    return AUTO_SUGGESTIONS.filter(suggestion =>
      suggestion.keywords.some(keyword => combinedInput.includes(keyword))
    );
  }, [formSubject, formMessage]);

  // Ward search filter
  const filteredWards = useMemo(() => {
    const searchVal = directorySearch.toLowerCase().trim();
    if (!searchVal) return WARD_OFFICES;

    return WARD_OFFICES.filter(office =>
      office.name.toLowerCase().includes(searchVal) ||
      office.officer.toLowerCase().includes(searchVal) ||
      office.code.toLowerCase().includes(searchVal)
    );
  }, [directorySearch]);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans" style={{ fontFamily: "'IBM Plex Sans', sans-serif" }}>
      <LandingNavbar />

      {/* ═══════════════════════════════════════════════════════════════
          HERO BANNER — Blueprint Grid Theme
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bp-grid text-white py-16 px-6 lg:px-16 border-b border-grid relative">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-hazard uppercase mb-2">
              <Mail className="w-4 h-4 text-hazard inline-block animate-pulse" />
              CivicPulse Escalation & Help Desk
            </div>
            <h1 className="text-4xl lg:text-5xl font-display font-black uppercase tracking-wide leading-none">
              Contact <span className="text-hazard">& Support</span>
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl mt-3 leading-relaxed">
              Open a dispatch escalation, inquire about developer rates, or request incident audits. Our team and autonomous AI agents resolve queues within 24 hours.
            </p>
          </div>

          <div className="flex gap-4 bg-slate-900/60 p-4 border border-grid/60 rounded font-mono text-xs text-center">
            <div className="px-3 border-r border-grid/30">
              <span className="block text-base font-bold text-white">4.8 Hrs</span>
              <span className="text-[9px] text-slate-400 uppercase">Avg Response</span>
            </div>
            <div className="px-3">
              <span className="block text-base font-bold text-verified">14 Tickets</span>
              <span className="text-[9px] text-slate-400 uppercase">Active Queue</span>
            </div>
          </div>
        </div>

        {/* Global Breadcrumb */}
        <div className="max-w-6xl mx-auto mt-6">
          <Link to="/" className="text-xs font-mono text-slate-400 hover:text-white transition no-underline">
            &larr; Return to Landing
          </Link>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          INTERACTIVE NAV TABS
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-paper-dim sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 flex justify-start gap-4">
          {[
            { id: 'form', label: 'Escalation Form', icon: <FileText className="w-4 h-4" /> },
            { id: 'chat', label: 'AI Help Desk Agent', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'directory', label: 'Ward Directory', icon: <MapPin className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-4 px-3 text-sm font-bold border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-hazard text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TAB PANELS CONTENT
      ═══════════════════════════════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-6 py-10 flex-1 w-full">
        
        {/* Panel 1: Escalation Form */}
        {activeTab === 'form' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Form Column */}
            <div className="lg:col-span-7 bg-white border border-paper-dim rounded p-6 shadow-sm space-y-6">
              <div>
                <h3 className="font-bold text-base text-ink flex items-center gap-1.5">
                  <FileText className="w-5 h-5 text-hazard" />
                  Raise Support Escalation
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-sans mt-0.5">
                  Submit a formal ticket regarding disputes, coordinate offsets, or general inquiries.
                </p>
              </div>

              {ticketSubmitted ? (
                <div className="bg-verified/10 border border-verified rounded p-6 text-center space-y-4">
                  <Sparkles className="w-12 h-12 text-verified mx-auto animate-bounce" />
                  <h4 className="font-bold text-ink text-base font-mono uppercase">Ticket Raised Successfully</h4>
                  <p className="text-xs text-slate-650 max-w-sm mx-auto font-sans leading-relaxed">
                    Your request has been cataloged inside our multi-agent dispatch queue under tracking ID <b>CP-TKT-{Math.floor(Math.random() * 90000) + 10000}</b>. Our support agent will check details and respond within 4.8 hours.
                  </p>
                  <button
                    onClick={() => setTicketSubmitted(false)}
                    className="btn-secondary py-1.5 px-4 text-xs font-mono uppercase tracking-wider cursor-pointer"
                  >
                    Raise Another Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-ink block font-mono">Your Name</label>
                      <input
                        type="text"
                        required
                        className="w-full p-2.5 border border-paper-dim rounded focus:outline-none focus:border-hazard font-sans"
                        placeholder="e.g. Vikramaditya Sen"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-ink block font-mono">Your Email</label>
                      <input
                        type="email"
                        required
                        className="w-full p-2.5 border border-paper-dim rounded focus:outline-none focus:border-hazard font-sans"
                        placeholder="e.g. vikram@delhi.res.in"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
                    <div className="space-y-1.5">
                      <label className="font-bold text-ink block">Inquiry Type</label>
                      <select
                        className="w-full p-2.5 border border-paper-dim rounded bg-white focus:outline-none focus:border-hazard cursor-pointer"
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                      >
                        <option value="inquiry">General Inquiry</option>
                        <option value="dispute">Dispute Report verification</option>
                        <option value="developer">Developer Tier Limit Increase</option>
                        <option value="purge">GDPR Data Delete Request</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-ink block">Municipal Ward</label>
                      <select
                        className="w-full p-2.5 border border-paper-dim rounded bg-white focus:outline-none focus:border-hazard cursor-pointer"
                        value={formWard}
                        onChange={(e) => setFormWard(e.target.value)}
                      >
                        {WARD_OFFICES.map(ward => (
                          <option key={ward.code} value={ward.code}>{ward.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-ink block font-mono">Subject</label>
                    <input
                      type="text"
                      required
                      className="w-full p-2.5 border border-paper-dim rounded focus:outline-none focus:border-hazard font-sans"
                      placeholder="Summary description of support request"
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-ink block font-mono">Detailed Message</label>
                    <textarea
                      rows={5}
                      required
                      className="w-full p-2.5 border border-paper-dim rounded focus:outline-none focus:border-hazard font-sans"
                      placeholder="Explain details of coordinates, ticket IDs, or api scopes..."
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full btn-primary bg-slate-900 hover:bg-slate-800 text-white py-2.5 font-bold uppercase tracking-wider border-none flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Activity className="w-4 h-4 animate-spin text-hazard" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {isSubmitting ? 'Raising Ticket...' : 'Submit Escalation'}
                  </button>
                </form>
              )}
            </div>

            {/* Suggestions Column (helps prevent duplicates) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Dynamic suggestion panel */}
              <div className="bg-slate-50 border border-paper-dim rounded p-5 space-y-4">
                <h3 className="text-xs font-mono font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-hazard" />
                  Instant suggestions
                </h3>

                {matchedSuggestions.length === 0 ? (
                  <p className="text-xs text-slate-500 font-sans leading-normal">
                    Type inside the subject or message box. Our system parses keywords in real time to suggest solutions immediately, which helps avoid raising duplicate tickets.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {matchedSuggestions.map((sug, idx) => (
                      <div key={idx} className="bg-white border border-paper-dim p-3 rounded space-y-1.5 shadow-sm">
                        <span className="font-bold text-ink text-xs block font-mono">{sug.title}</span>
                        <p className="text-[11px] text-slate-500 leading-normal font-sans">{sug.snippet}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* General SLAs list */}
              <div className="bg-white border border-paper-dim rounded p-5 space-y-4 shadow-sm text-xs">
                <h3 className="font-bold text-sm text-ink uppercase tracking-wider font-mono">Service SLAs</h3>
                
                <div className="divide-y divide-paper-dim">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-550">General Support</span>
                    <span className="font-bold text-ink font-mono">&lt; 12 Hours</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-550">API Key Disputes</span>
                    <span className="font-bold text-ink font-mono">&lt; 4 Hours</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-550">GDPR Deletion Request</span>
                    <span className="font-bold text-ink font-mono">&lt; 24 Hours</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Panel 2: Live Chat Simulator */}
        {activeTab === 'chat' && (
          <div className="max-w-2xl mx-auto bg-slate-950 text-white border border-slate-900 rounded-lg overflow-hidden flex flex-col h-[520px] shadow-2xl">
            
            {/* Header info */}
            <div className="bg-slate-900 px-4 py-3.5 border-b border-slate-850 flex justify-between items-center flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-verified animate-pulse" />
                <div>
                  <span className="text-xs font-mono font-bold block leading-none text-white">AI Support Agent</span>
                  <span className="text-[9px] text-slate-400 mt-0.5 block leading-none">CivicPulse Helper Core</span>
                </div>
              </div>
              <span className="text-[9px] font-mono bg-slate-850 border border-slate-800 px-2 py-0.5 rounded text-slate-400">
                ACTIVE
              </span>
            </div>

            {/* Message area */}
            <div className="p-4 flex-1 overflow-y-auto space-y-4 bg-slate-950/70">
              {chatMessages.map(msg => (
                <div key={msg.id} className={`flex gap-3 max-w-[80%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs ${
                    msg.sender === 'user' ? 'bg-hazard text-ink' : 'bg-slate-800 text-white'
                  }`}>
                    {msg.sender === 'user' ? <User className="w-4 h-4" /> : 'AI'}
                  </div>
                  <div className="space-y-1">
                    <div className={`p-3 rounded text-xs leading-relaxed font-sans ${
                      msg.sender === 'user' ? 'bg-slate-900 text-slate-200' : 'bg-slate-900/40 text-slate-350 border border-slate-900'
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-500 block text-right font-mono">{msg.timestamp}</span>
                  </div>
                </div>
              ))}

              {isAgentTyping && (
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs">AI</div>
                  <div className="bg-slate-900/40 border border-slate-900 p-3 rounded text-xs text-slate-500 animate-pulse">
                    Agent is processing query context...
                  </div>
                </div>
              )}
            </div>

            {/* Pre-made quick questions */}
            <div className="px-4 py-2 border-t border-slate-900 flex gap-2 overflow-x-auto flex-wrap bg-slate-950/40">
              {PRE_MADE_CHAT_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendChatMessage(q)}
                  disabled={isAgentTyping}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded text-[9px] font-mono border border-slate-850 cursor-pointer whitespace-nowrap disabled:opacity-50 transition"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChatMessage(chatInput);
              }}
              className="p-3 bg-slate-900 border-t border-slate-850 flex gap-2"
            >
              <input
                type="text"
                disabled={isAgentTyping}
                placeholder="Ask about rate limits, duplicate merging..."
                className="flex-1 p-2 bg-slate-950 border border-slate-800 rounded text-xs focus:outline-none focus:border-hazard text-white disabled:opacity-50 font-sans"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button
                type="submit"
                disabled={isAgentTyping}
                className="btn-primary bg-hazard hover:bg-yellow-500 text-ink px-4 py-2 text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>
        )}

        {/* Panel 3: Ward Directory */}
        {activeTab === 'directory' && (
          <div className="space-y-6">
            
            {/* Search filter */}
            <div className="flex items-center gap-3 bg-white border border-paper-dim rounded-lg px-3 py-2 max-w-md shadow-sm">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search ward office code, officer name..."
                className="flex-1 border-none focus:outline-none text-xs font-sans"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
              />
            </div>

            {/* Directory list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredWards.length === 0 ? (
                <div className="col-span-2 text-center py-10 bg-white border border-paper-dim rounded text-slate-450 italic">
                  No ward office matches search keyword.
                </div>
              ) : (
                filteredWards.map(ward => (
                  <div
                    key={ward.code}
                    className="bg-white border border-paper-dim rounded p-5 hover:border-slate-350 transition flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-[9px] font-bold px-2 py-0.5 bg-paper-dim text-slate-600 rounded uppercase tracking-wider">
                          {ward.code}
                        </span>
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          ward.status === 'Open' ? 'bg-verified text-white' : 'bg-slate-200 text-slate-650'
                        }`}>
                          {ward.status}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-ink leading-tight">{ward.name}</h3>
                      
                      <div className="space-y-1 pt-1.5 text-xs text-slate-500 font-sans">
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>Officer: <b>{ward.officer}</b></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>Phone: {ward.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>Email: {ward.email}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-paper-dim/60 pt-3 flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Hours: {ward.hours}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

      </div>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER DECK
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-t border-paper-dim py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <div>
            <span>© Civic Pulse Network — Help Desk Escalations.</span>
          </div>
          <div className="flex gap-4">
            <Link to="/home" className="hover:text-ink transition no-underline">Live Feed</Link>
            <span>&bull;</span>
            <Link to="/security" className="hover:text-ink transition no-underline">Security Center</Link>
            <span>&bull;</span>
            <Link to="/api-access" className="hover:text-ink transition no-underline">Developer API</Link>
          </div>
        </div>
      </div>

    </div>
  );
}
