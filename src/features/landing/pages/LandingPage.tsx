import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  Play,
  BriefcaseBusiness,
  FolderArchive,
  CheckCircle2,
  Users,
  Compass,
  Star,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { useAuth } from '../../../app/providers/auth-context'

export function LandingPage() {
  const auth = useAuth()
  const [showDemoModal, setShowDemoModal] = useState(false)
  const isAuthenticated = Boolean(auth.session || auth.dataMode === 'demo')

  return (
    <div className="min-h-screen bg-[#09090F] text-[#F5F3FF] selection:bg-[#885CF6] selection:text-white relative overflow-hidden font-sans">
      {/* Background Subtle Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Atmospheric Radial Glows */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle at 50% 20%, rgba(136, 92, 246, 0.18) 0%, rgba(9, 9, 15, 0) 70%)',
        }}
      />

      {/* Floating Sticky Glass Navigation */}
      <header className="sticky top-4 z-50 max-w-6xl mx-auto px-4 sm:px-6">
        <nav
          className="flex items-center justify-between px-5 py-3 rounded-2xl bg-[#10101A]/85 backdrop-blur-xl border border-[#1E1E2C] shadow-2xl transition-all"
          style={{
            boxShadow: '0 16px 40px -10px rgba(0, 0, 0, 0.7), 0 0 20px rgba(136, 92, 246, 0.1)',
          }}
          aria-label="Main Navigation"
        >
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group" aria-label="CareerOS Home">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#885CF6] to-[#6386F1] flex items-center justify-center text-white font-bold text-lg shadow-[0_0_16px_rgba(136,92,246,0.6)]">
              c
            </span>
            <span className="font-bold text-lg tracking-tight text-white group-hover:text-[#F5F3FF] transition-colors">
              CareerOS
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-7 text-xs font-medium text-[#A1A1AA]">
            <a href="#features" className="hover:text-white transition-colors">Product</a>
            <a href="#pipeline" className="hover:text-white transition-colors">Features</a>
            <a href="#preview" className="hover:text-white transition-colors">Overview</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <Link to="/design-system" className="hover:text-[#885CF6] transition-colors flex items-center gap-1">
              <span>System</span>
              <Sparkles size={12} className="text-[#885CF6]" />
            </Link>
          </div>

          {/* Auth Action Buttons */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-4 py-2 bg-[#885CF6] hover:bg-[#7C3AED] active:scale-[0.98] text-white text-xs font-semibold rounded-xl transition-all shadow-[0_0_20px_rgba(136,92,246,0.4)]"
              >
                <span>Go to Workspace</span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth/login"
                  className="hidden sm:inline-block px-3.5 py-1.5 text-xs font-medium text-[#D4D4D8] hover:text-white transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth/signup"
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#885CF6] to-[#6386F1] hover:brightness-110 active:scale-[0.98] text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_16px_rgba(136,92,246,0.35)]"
                >
                  <span>Get started free</span>
                  <ArrowRight size={13} />
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 text-center">
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181828] border border-[#2B2B44] text-xs font-medium text-[#C4B5FD] mb-6 shadow-sm animate-fade-in">
          <Sparkles size={14} className="text-[#885CF6]" />
          <span>New: AI-driven career intelligence</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1] mb-6">
          Take control of your{' '}
          <span className="bg-gradient-to-r from-[#C4B5FD] via-[#885CF6] to-[#6386F1] bg-clip-text text-transparent">
            career journey.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed mb-8">
          Track applications, organize companies, prepare for interviews, manage professional connections,
          and build your next career move in one focused workspace.
        </p>

        {/* Dual CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14">
          <Link
            to={isAuthenticated ? '/dashboard' : '/auth/signup'}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#885CF6] to-[#6386F1] hover:brightness-110 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all shadow-[0_8px_24px_rgba(136,92,246,0.45)]"
          >
            <span>Get started free</span>
            <ArrowRight size={15} />
          </Link>
          <button
            onClick={() => setShowDemoModal(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-[#141422] hover:bg-[#1B1B2E] active:scale-[0.98] border border-[#28283C] text-[#F5F3FF] text-sm font-medium rounded-xl transition-all shadow-sm"
          >
            <Play size={14} className="text-[#885CF6] fill-[#885CF6]" />
            <span>Watch product demo</span>
          </button>
        </div>

        {/* Social Proof Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-16">
          <div className="p-4 rounded-2xl bg-[#10101A]/80 border border-[#1E1E2C] text-center shadow-lg">
            <div className="text-2xl sm:text-3xl font-extrabold text-white">50K+</div>
            <div className="text-xs text-[#71717A] mt-1 font-medium">Users worldwide</div>
          </div>
          <div className="p-4 rounded-2xl bg-[#10101A]/80 border border-[#1E1E2C] text-center shadow-lg">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#885CF6]">99.9%</div>
            <div className="text-xs text-[#71717A] mt-1 font-medium">Platform uptime</div>
          </div>
          <div className="p-4 rounded-2xl bg-[#10101A]/80 border border-[#1E1E2C] text-center shadow-lg">
            <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-center justify-center gap-1">
              <span>4.8/5</span>
              <Star size={16} className="text-amber-400 fill-amber-400" />
            </div>
            <div className="text-xs text-[#71717A] mt-1 font-medium">User rating</div>
          </div>
        </div>

        {/* Live Interactive Dashboard Preview Frame (Reference Image 3) */}
        <div id="preview" className="relative mt-8 group">
          {/* Outer Violet Aura Glow */}
          <div
            className="absolute -inset-4 sm:-inset-6 rounded-3xl opacity-50 blur-3xl pointer-events-none transition-opacity duration-700 group-hover:opacity-75"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(136, 92, 246, 0.45) 0%, rgba(99, 134, 241, 0.2) 40%, transparent 70%)',
            }}
          />

          {/* Elevated Viewport Container */}
          <div className="relative rounded-2xl border border-[#2A2A40] bg-[#0E0E18] overflow-hidden shadow-2xl">
            {/* Mock Topbar */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#131322] border-b border-[#1E1E2C]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#EF4444]/80" />
                <div className="w-3 h-3 rounded-full bg-[#F59E0B]/80" />
                <div className="w-3 h-3 rounded-full bg-[#10B981]/80" />
                <span className="ml-3 text-xs text-[#71717A] font-mono">careeros.app/dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#885CF6] animate-pulse" />
                <span className="text-[11px] text-[#A1A1AA] font-medium">Live Workspace</span>
              </div>
            </div>

            {/* Dashboard Content Mock */}
            <div className="p-4 sm:p-6 md:p-8 text-left bg-gradient-to-b from-[#10101C] to-[#0A0A12]">
              {/* Workspace Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1C1C2C]">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">Good morning, Aryan</h3>
                  <p className="text-xs text-[#71717A]">Here is what is happening with your career today.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-block px-3 py-1 rounded-lg bg-[#885CF6]/15 border border-[#885CF6]/30 text-[#C4B5FD] text-xs font-semibold">
                    12 Active Roles
                  </span>
                  <Link
                    to="/dashboard"
                    className="px-3 py-1.5 rounded-lg bg-[#885CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] transition-colors"
                  >
                    Open Live
                  </Link>
                </div>
              </div>

              {/* Pipeline & Preview Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Column 1: Application Pipeline */}
                <div className="p-4 rounded-xl bg-[#141422] border border-[#222236]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-semibold text-[#D4D4D8]">Application Pipeline</span>
                    <span className="text-[10px] text-[#885CF6] font-mono">Stage view</span>
                  </div>
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-lg bg-[#19192B] border border-[#26263D] flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">Figma — Product Designer</div>
                        <div className="text-[10px] text-[#71717A]">Round 3 · In-person</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#885CF6]/20 text-[#C4B5FD]">
                        Interview
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#19192B] border border-[#26263D] flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">Stripe — UX Engineer</div>
                        <div className="text-[10px] text-[#71717A]">Technical Screen · Video</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300">
                        Assessment
                      </span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Upcoming Interviews */}
                <div className="p-4 rounded-xl bg-[#141422] border border-[#222236]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-semibold text-[#D4D4D8]">Upcoming Interviews</span>
                    <span className="text-[10px] text-emerald-400 font-mono">3 scheduled</span>
                  </div>
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-lg bg-[#19192B] border border-[#26263D]">
                      <div className="text-xs font-medium text-white">Linear — Product Lead</div>
                      <div className="text-[10px] text-[#A1A1AA] mt-0.5">Tomorrow at 2:00 PM · Behavioral</div>
                      <div className="w-full bg-[#10101A] h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-[#885CF6] h-full rounded-full" style={{ width: '85%' }} />
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#19192B] border border-[#26263D]">
                      <div className="text-xs font-medium text-white">Vercel — Frontend Architect</div>
                      <div className="text-[10px] text-[#A1A1AA] mt-0.5">Friday at 11:30 AM · System Design</div>
                      <div className="w-full bg-[#10101A] h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-[#6386F1] h-full rounded-full" style={{ width: '60%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 3: AI Career Insights */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-[#1A152E] to-[#121222] border border-[#352854]">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={14} className="text-[#C4B5FD]" />
                    <span className="text-xs font-semibold text-white">AI Career Insights</span>
                  </div>
                  <div className="space-y-2 text-xs text-[#D4D4D8] leading-relaxed">
                    <div className="p-2 rounded-lg bg-black/20 border border-white/5">
                      <p className="text-[11px] text-[#C4B5FD] font-medium mb-1">✦ Follow-up suggested:</p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        It has been 4 days since your Stripe interview. A polite follow-up is recommended today.
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-black/20 border border-white/5">
                      <p className="text-[11px] text-[#C4B5FD] font-medium mb-1">✦ Resume match:</p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        Adding &quot;Design Systems&quot; to your resume increased match score by 18%.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid: Designed for Every Stage */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-[#1E1E2C] relative z-10">
        <div className="text-center mb-16">
          <p className="text-xs uppercase font-bold tracking-widest text-[#885CF6] mb-2">Grid Architecture</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Designed for every stage
          </h2>
          <p className="text-sm text-[#A1A1AA] mt-2 max-w-xl mx-auto">
            From discovering opportunities to negotiating offers, CareerOS streamlines your entire professional pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Job Applications */}
          <div className="p-7 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all group">
            <div className="w-10 h-10 rounded-xl bg-[#885CF6]/15 flex items-center justify-center text-[#885CF6] mb-5 group-hover:scale-105 transition-transform">
              <BriefcaseBusiness size={20} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Job Applications Pipeline</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
              Track stages from Wishlist to Offer with instant drag-and-drop kanban boards, timeline history, and custom tags.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-medium">
              <span className="px-2.5 py-1 rounded-full bg-[#885CF6]/15 text-[#C4B5FD] border border-[#885CF6]/25">
                Wishlist
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25">
                Applied
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25">
                Assessment
              </span>
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                Interview
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                Offer
              </span>
            </div>
          </div>

          {/* Card 2: Career Vault */}
          <div className="p-7 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all group">
            <div className="w-10 h-10 rounded-xl bg-[#6386F1]/15 flex items-center justify-center text-[#6386F1] mb-5 group-hover:scale-105 transition-transform">
              <FolderArchive size={20} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Career Vault & Resumes</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
              Centralize resume variants, portfolios, job description extracts, and reference letters in secure cloud storage.
            </p>
            <div className="space-y-1.5 text-xs text-[#A1A1AA]">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>Automated skill extraction from saved job descriptions</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>Resume version tagging linked to specific applications</span>
              </div>
            </div>
          </div>

          {/* Card 3: Contacts & Planner */}
          <div className="p-7 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all group">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400 mb-5 group-hover:scale-105 transition-transform">
              <Users size={20} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Network & Follow-up Planner</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
              Never miss a recruiter check-in. Manage contacts, interview rounds, and priority follow-ups with calendar syncing.
            </p>
            <div className="flex items-center gap-3 text-xs text-[#71717A]">
              <span className="flex items-center gap-1">
                <Compass size={14} className="text-[#885CF6]" />
                <span>Milestone schedules</span>
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Zap size={14} className="text-amber-400" />
                <span>Priority tasks</span>
              </span>
            </div>
          </div>

          {/* Card 4: AI Career Intelligence */}
          <div className="p-7 rounded-2xl bg-gradient-to-br from-[#10101A] to-[#161226] border border-[#2A2342] hover:border-[#3D325E] transition-all group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#885CF6] to-[#6386F1] flex items-center justify-center text-white mb-5 group-hover:scale-105 transition-transform shadow-[0_0_16px_rgba(136,92,246,0.5)]">
              <Sparkles size={20} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">AI Career Intelligence</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
              Receive smart recommendations, extract required skills from raw job posts, and optimize interview preparation notes.
            </p>
            <div className="p-3 rounded-xl bg-[#09090F]/70 border border-[#221C38] text-[11px] text-[#C4B5FD]">
              &ldquo;Matched 9 of 10 skills for Frontend Architect. Recommended practice: distributed state patterns.&rdquo;
            </div>
          </div>
        </div>
      </section>

      {/* Pricing / Value Proposition Section */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 py-20 border-t border-[#1E1E2C] relative z-10 text-center">
        <p className="text-xs uppercase font-bold tracking-widest text-[#885CF6] mb-2">Transparent Pricing</p>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
          Free to start. Scale as you grow.
        </h2>
        <p className="text-sm text-[#A1A1AA] mb-12 max-w-lg mx-auto">
          Start organizing your career in minutes with full access to core features.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto text-left">
          {/* Individual / Free Tier */}
          <div className="p-8 rounded-2xl bg-[#10101A] border border-[#1E1E2C] flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-[#A1A1AA] uppercase tracking-wider">Free Forever</div>
              <div className="text-3xl font-extrabold text-white mt-2 mb-4">$0 <span className="text-xs text-[#71717A] font-normal">/ month</span></div>
              <p className="text-xs text-[#A1A1AA] mb-6">Essential pipeline tracking for individual job seekers.</p>
              <ul className="space-y-3 text-xs text-[#D4D4D8]">
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Unlimited job applications</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Up to 50 target companies & contacts</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Career Vault document storage (50MB)</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Browser-local demo workspace</li>
              </ul>
            </div>
            <Link
              to="/auth/signup"
              className="w-full mt-8 py-2.5 text-center bg-[#181828] hover:bg-[#202034] border border-[#2B2B40] text-white text-xs font-semibold rounded-xl transition-all"
            >
              Get started free
            </Link>
          </div>

          {/* Pro Tier */}
          <div className="p-8 rounded-2xl bg-gradient-to-b from-[#151226] to-[#10101C] border border-[#3E2E66] shadow-[0_0_32px_rgba(136,92,246,0.15)] flex flex-col justify-between relative">
            <span className="absolute -top-3 right-6 px-3 py-1 bg-gradient-to-r from-[#885CF6] to-[#6386F1] text-white text-[10px] font-bold uppercase rounded-full shadow-md">
              Most Popular
            </span>
            <div>
              <div className="text-sm font-bold text-[#C4B5FD] uppercase tracking-wider">CareerOS Pro</div>
              <div className="text-3xl font-extrabold text-white mt-2 mb-4">$12 <span className="text-xs text-[#71717A] font-normal">/ month</span></div>
              <p className="text-xs text-[#A1A1AA] mb-6">AI recommendations and advanced resume intelligence.</p>
              <ul className="space-y-3 text-xs text-[#D4D4D8]">
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#885CF6]" /> Everything in Free</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#885CF6]" /> Unlimited documents & 1GB Vault</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#885CF6]" /> AI Job Description skill extractor</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#885CF6]" /> Resume match scoring & interview coaching</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#885CF6]" /> Multi-device Supabase cloud sync</li>
              </ul>
            </div>
            <Link
              to="/auth/signup"
              className="w-full mt-8 py-2.5 text-center bg-gradient-to-r from-[#885CF6] to-[#6386F1] hover:brightness-110 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_16px_rgba(136,92,246,0.4)]"
            >
              Start 14-day free trial
            </Link>
          </div>
        </div>
      </section>

      {/* Public Footer (Reference Image 3) */}
      <footer className="border-t border-[#1E1E2C] bg-[#0A0A10] py-16 px-4 sm:px-6 relative z-10">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Info */}
          <div className="col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#885CF6] to-[#6386F1] flex items-center justify-center text-white font-bold text-sm">
                c
              </span>
              <span className="font-bold text-lg text-white">CareerOS</span>
            </Link>
            <p className="text-xs text-[#71717A] max-w-sm leading-relaxed mb-4">
              The personal career operating system designed to manage your professional journey in one unified workspace.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#52525B]">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>SOC2 Type II compliant & encrypted</span>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-white mb-4">Product</div>
            <ul className="space-y-2.5 text-xs text-[#71717A]">
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Application</Link></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
              <li><Link to="/vault" className="hover:text-white transition-colors">Career Vault</Link></li>
              <li><Link to="/design-system" className="hover:text-white transition-colors">Design System</Link></li>
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-white mb-4">Resources</div>
            <ul className="space-y-2.5 text-xs text-[#71717A]">
              <li><a href="#features" className="hover:text-white transition-colors">Documentation</a></li>
              <li><a href="mailto:hello@careeros.example" className="hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#preview" className="hover:text-white transition-colors">Guides</a></li>
              <li><Link to="/auth/login" className="hover:text-white transition-colors">Member Sign In</Link></li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-white mb-4">Company</div>
            <ul className="space-y-2.5 text-xs text-[#71717A]">
              <li><span className="text-[#52525B]">About</span></li>
              <li><span className="text-[#52525B]">Careers</span></li>
              <li><span className="text-[#52525B]">Terms of Service</span></li>
              <li><span className="text-[#52525B]">Privacy Policy</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Sparkle */}
        <div className="max-w-6xl mx-auto pt-8 border-t border-[#181824] flex flex-col sm:flex-row items-center justify-between text-xs text-[#52525B] gap-4">
          <div>© 2026 CareerOS Inc. All rights reserved. Built for professionals worldwide.</div>
          <div className="flex items-center gap-4">
            <span className="hover:text-white transition-colors cursor-pointer">Twitter / X</span>
            <span className="hover:text-white transition-colors cursor-pointer">LinkedIn</span>
            <span className="hover:text-white transition-colors cursor-pointer">GitHub</span>
            <Sparkles size={14} className="text-[#885CF6]" />
          </div>
        </div>
      </footer>

      {/* Product Demo Modal */}
      {showDemoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowDemoModal(false)}
        >
          <div
            className="w-full max-w-xl bg-[#12121E] border border-[#29293C] rounded-2xl p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#1E1E2C]">
              <div className="flex items-center gap-2">
                <Play size={16} className="text-[#885CF6]" />
                <span className="font-bold text-sm text-white">CareerOS Product Walkthrough</span>
              </div>
              <button
                onClick={() => setShowDemoModal(false)}
                className="text-[#71717A] hover:text-white transition-colors p-1"
                aria-label="Close demo"
              >
                <X size={16} />
              </button>
            </div>
            <div className="aspect-video rounded-xl bg-gradient-to-br from-[#181828] to-[#0D0D16] border border-[#222234] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-[#885CF6]/20 border border-[#885CF6]/40 flex items-center justify-center text-[#C4B5FD] mb-3">
                <Play size={24} className="fill-[#885CF6] text-[#885CF6] ml-1" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Interactive Workspace Walkthrough</h4>
              <p className="text-xs text-[#71717A] max-w-sm mb-4">
                Explore tracking applications, managing Vault resumes, and utilizing AI job description analysis.
              </p>
              <Link
                to="/dashboard"
                onClick={() => setShowDemoModal(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#885CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-lg transition-colors shadow-md"
              >
                <span>Launch Interactive Demo</span>
                <ExternalLink size={12} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
