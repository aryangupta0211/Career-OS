import { useEffect, useState, useRef, type FormEvent, type ChangeEvent, type KeyboardEvent, type ClipboardEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Sparkles, Check, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../../app/providers/auth-context'
import { isSupabaseConfigured } from '../../../shared/api/supabase'
import { safeWorkspaceReturnPath as safePath } from '../../../shared/auth/safeReturnPath'

type AuthPageKind = 'login' | 'signup' | 'forgot-password' | 'recovery' | 'confirm'

const headings: Record<AuthPageKind, { title: string; subtitle: string }> = {
  login: { title: 'Welcome back', subtitle: 'Log in to your account' },
  signup: { title: 'Create your account', subtitle: 'Start managing your career journey' },
  'forgot-password': { title: 'Reset your password', subtitle: "Enter your email and we'll send you instructions to reset your password" },
  recovery: { title: 'Choose a new password', subtitle: 'Set a secure password for your CareerOS account' },
  confirm: { title: 'Check your email', subtitle: "We've sent a 6-digit verification code to your email" },
}

export function safeWorkspaceReturnPath(state: unknown): string {
  return typeof state === 'object' && state !== null && 'from' in state
    ? safePath(state.from)
    : '/dashboard'
}

function calculatePasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: 'bg-transparent' }
  let score = 0
  if (password.length >= 8) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^a-zA-Z0-9]/.test(password)) score += 1

  if (score === 1) return { score: 1, label: 'Weak', color: 'bg-red-500' }
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' }
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-blue-500' }
  if (score === 4) return { score: 4, label: 'Strong', color: 'bg-emerald-500' }
  return { score: 1, label: 'Weak', color: 'bg-red-500' }
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.67v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.16z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  )
}

export function AuthPage({ page }: { page: AuthPageKind }) {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [agreeTerms, setAgreeTerms] = useState(true)
  const oauthRedirected = useRef(false)

  // 6-digit verification code state
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', ''])
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])
  const confirmEmail = searchParams.get('email') || (typeof location.state === 'object' && location.state !== null && 'email' in location.state ? String(location.state.email) : 'your email')

  const passwordStrength = calculatePasswordStrength(passwordValue)
  const isOAuthCallback = page === 'confirm' && searchParams.has('next')
  const oauthDestination = safePath(searchParams.get('next'))

  useEffect(() => {
    if (!isOAuthCallback || oauthRedirected.current || auth.loading || auth.provisioning) return
    if (auth.authError) {
      setError(auth.authError)
      return
    }
    if (auth.provisioningError) {
      setError(auth.provisioningError)
      return
    }
    if (!auth.session) {
      setError('Google sign-in was not completed. Please try again.')
      return
    }
    // API mode must complete the existing verified-identity provisioning first.
    if (auth.dataMode === 'api' && !auth.user) return
    oauthRedirected.current = true
    navigate(oauthDestination, { replace: true })
  }, [auth.authError, auth.dataMode, auth.loading, auth.provisioning, auth.provisioningError, auth.session, auth.user, isOAuthCallback, navigate, oauthDestination])

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const newOtp = [...otpCode]
    newOtp[index] = digit
    setOtpCode(newOtp)

    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    const newOtp = [...otpCode]
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || ''
    }
    setOtpCode(newOtp)
    const nextIndex = Math.min(pasted.length, 5)
    otpInputRefs.current[nextIndex]?.focus()
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    setBusy(true)

    try {
      if (page === 'signup') {
        const name = String(form.get('name') ?? '').trim()
        if (password.length < 8) throw new Error('Use a password with at least 8 characters.')
        if (password !== String(form.get('confirmPassword') ?? '')) throw new Error('The passwords do not match.')
        await auth.signUp(name, email, password)
        setNotice('Check your email for a confirmation link before signing in.')
      } else if (page === 'login') {
        await auth.signIn(email, password)
        navigate(safeWorkspaceReturnPath(location.state), { replace: true })
      } else if (page === 'forgot-password') {
        await auth.requestPasswordReset(email)
        setNotice('If an account exists for that address, a password reset link is on its way.')
      } else if (page === 'recovery') {
        if (password.length < 8) throw new Error('Use a password with at least 8 characters.')
        if (password !== String(form.get('confirmPassword') ?? '')) throw new Error('The passwords do not match.')
        await auth.updatePassword(password)
        setNotice('Your password has been updated. You can continue to your workspace.')
      } else if (page === 'confirm') {
        const fullToken = otpCode.join('')
        if (fullToken.length !== 6) {
          throw new Error('Please enter all 6 digits of your verification code.')
        }
        if (auth.verifyOtp) {
          await auth.verifyOtp(confirmEmail, fullToken)
          setNotice('Email verified successfully! You can now enter your workspace.')
          setTimeout(() => navigate(safeWorkspaceReturnPath(location.state), { replace: true }), 1200)
        } else {
          setNotice('Code submitted. If valid, your account is verified.')
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (auth.signInWithGoogle) {
        await auth.signInWithGoogle(safeWorkspaceReturnPath(location.state))
      } else {
        throw new Error('Google OAuth is not configured in this environment.')
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Google authentication failed. Please try again.')
      setBusy(false)
    }
  }

  const handleResendCode = async () => {
    setError('')
    setNotice('')
    try {
      if (auth.resendVerificationEmail && confirmEmail !== 'your email') {
        await auth.resendVerificationEmail(confirmEmail)
        setNotice(`A new 6-digit verification code was sent to ${confirmEmail}.`)
      } else {
        setNotice('A new verification code was requested.')
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not resend code. Please try again.')
    }
  }

  const configured = isSupabaseConfigured
  const authReady = auth.loading ? (
    <div className="auth-message flex items-center gap-2" role="status">
      <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      <span>Restoring your session…</span>
    </div>
  ) : null

  const showPasswordFields = page === 'signup' || page === 'login' || page === 'recovery'
  const isConfirmPage = page === 'confirm'

  return (
    <main className="auth-page relative min-h-screen flex items-center justify-center p-4 bg-[#09090F] overflow-hidden select-none">
      {/* Background Decorative Grid and Glow */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(136, 92, 246, 0.18) 0%, rgba(9, 9, 15, 0) 65%)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Decorative Star / Sparkle in corner */}
      <div className="absolute bottom-8 right-8 text-[#885CF6]/30 hidden lg:block pointer-events-none">
        <Sparkles size={36} />
      </div>

      {/* Main Auth Card */}
      <section
        className="auth-card relative z-10 w-full max-w-[440px] p-8 sm:p-9 bg-[#10101A]/90 backdrop-blur-xl border border-[#1E1E2C] rounded-2xl shadow-2xl"
        style={{
          boxShadow: '0 24px 64px -12px rgba(0, 0, 0, 0.8), 0 0 32px rgba(136, 92, 246, 0.12)',
        }}
        aria-labelledby="auth-title"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <Link to="/" className="inline-flex items-center gap-2 group" aria-label="CareerOS Home">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#885CF6] to-[#6386F1] flex items-center justify-center text-white font-bold text-lg shadow-[0_0_16px_rgba(136,92,246,0.5)]">
              c
            </span>
            <span className="font-bold text-xl tracking-tight text-white font-sans group-hover:text-[#F5F3FF] transition-colors">
              CareerOS
            </span>
          </Link>
        </div>

        {/* Title and Subtitle */}
        <div className="text-center mb-6">
          <h1 id="auth-title" className="text-2xl font-bold text-white tracking-tight">
            {headings[page].title}
          </h1>
          <p className="text-xs text-[#A1A1AA] mt-1.5 leading-relaxed">
            {isConfirmPage && confirmEmail !== 'your email'
              ? `We've sent a 6-digit verification code to ${confirmEmail}`
              : headings[page].subtitle}
          </p>
        </div>

        {/* Google OAuth Button (Login & Signup) */}
        {(page === 'login' || page === 'signup') && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy || !configured}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-[#171722] hover:bg-[#1E1E2C] active:scale-[0.99] border border-[#292936] hover:border-[#3E3E52] rounded-xl text-sm font-medium text-[#F5F3FF] transition-all shadow-sm"
              aria-label={page === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
            >
              <GoogleIcon />
              <span>{page === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-[#1E1E2C]" />
              <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-medium">
                {page === 'signup' ? 'or register with email' : 'or login with email'}
              </span>
              <div className="flex-1 h-px bg-[#1E1E2C]" />
            </div>
          </>
        )}

        {/* 6-Digit OTP View for Confirm Page */}
        {isOAuthCallback ? (
          <div className="auth-form space-y-5" role={error ? 'alert' : 'status'}>
            {error ? (
              <div className="auth-error flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-xs text-red-400">
                <AlertCircle size={15} className="shrink-0" /><span>{error}</span>
              </div>
            ) : (
              <div className="auth-message flex items-center gap-2 p-3 bg-[#141420] border border-[#292936] rounded-xl text-xs text-[#D4D4D8]">
                <div className="w-3.5 h-3.5 border-2 border-[#A78BFA] border-t-transparent rounded-full animate-spin" />
                <span>{auth.loading ? 'Completing Google sign-in…' : auth.provisioning ? 'Preparing your workspace…' : 'Opening your workspace…'}</span>
              </div>
            )}
            {error && <Link to="/auth/login" className="button button-primary auth-submit w-full block text-center py-2.5 bg-[#885CF6] text-white rounded-xl text-sm font-medium">Return to sign in</Link>}
          </div>
        ) : isConfirmPage ? (
          <form onSubmit={submit} className="auth-form space-y-5">
            <div className="flex justify-between items-center gap-2 my-4">
              {otpCode.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpInputRefs.current[index] = el
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  onPaste={handleOtpPaste}
                  aria-label={`Digit ${index + 1}`}
                  className="w-12 h-14 text-center text-xl font-bold bg-[#141420] text-white border border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 rounded-xl transition-all outline-none"
                />
              ))}
            </div>

            {error && (
              <div className="auth-error flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-xs text-red-400" role="alert">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div className="auth-message flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-xs text-emerald-400" role="status">
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy || otpCode.some((d) => !d)}
              className="button button-primary auth-submit w-full py-2.5 bg-[#885CF6] hover:bg-[#7C3AED] active:scale-[0.99] text-white font-medium text-sm rounded-xl transition-all shadow-[0_4px_16px_rgba(136,92,246,0.35)] disabled:opacity-50"
            >
              {busy ? 'Verifying code…' : 'Verify Code'}
            </button>

            {/* Resend Code and Back to Login */}
            <div className="text-center pt-2 space-y-2 text-xs">
              <p className="text-[#A1A1AA]">
                Didn&apos;t receive the email?{' '}
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="text-[#885CF6] hover:text-[#A78BFA] font-medium transition-colors"
                >
                  Resend code
                </button>
              </p>
              <div>
                <Link
                  to="/auth/login"
                  className="inline-flex items-center gap-1.5 text-[#71717A] hover:text-[#F5F3FF] transition-colors"
                >
                  <ArrowLeft size={13} />
                  <span>Change email or Back to login</span>
                </Link>
              </div>
            </div>

            {auth.session && (
              <Link
                className="button button-primary auth-submit auth-link-button w-full mt-3 block text-center py-2.5 bg-[#885CF6] text-white rounded-xl text-sm font-medium"
                to="/"
              >
                Continue to CareerOS
              </Link>
            )}
          </form>
        ) : page === 'recovery' && !auth.session && !auth.loading ? (
          <div className="space-y-4">
            <div className="auth-message p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-300" role="alert">
              This recovery link is invalid or expired. Please request a new password reset link.
            </div>
            <Link
              className="button button-primary auth-submit auth-link-button w-full block text-center py-2.5 bg-[#885CF6] text-white rounded-xl text-sm font-medium"
              to="/auth/forgot-password"
            >
              Request another link
            </Link>
          </div>
        ) : (
          /* Standard Auth Form */
          <form onSubmit={submit} className="auth-form space-y-4">
            {page === 'signup' && (
              <label className="form-field block">
                <span className="block text-xs font-medium text-[#D4D4D8] mb-1.5">Your name</span>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 bg-[#141420] border border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 rounded-xl text-sm text-[#F5F3FF] placeholder-[#52525B] transition-all outline-none"
                />
              </label>
            )}

            {(page === 'login' || page === 'signup' || page === 'forgot-password') && (
              <label className="form-field block">
                <span className="block text-xs font-medium text-[#D4D4D8] mb-1.5">Email</span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder={page === 'signup' ? 'name@company.com' : 'Email address'}
                  className="w-full px-3.5 py-2.5 bg-[#141420] border border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 rounded-xl text-sm text-[#F5F3FF] placeholder-[#52525B] transition-all outline-none"
                />
              </label>
            )}

            {showPasswordFields && (
              <label className="form-field block">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-medium text-[#D4D4D8]">Password</span>
                  {page === 'signup' && passwordValue && (
                    <span className={`text-[11px] font-semibold ${
                      passwordStrength.score >= 3 ? 'text-emerald-400' : passwordStrength.score === 2 ? 'text-amber-400' : 'text-red-400'
                    }`}>
                      {passwordStrength.label}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={page === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={8}
                    value={passwordValue}
                    onChange={(e) => setPasswordValue(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 bg-[#141420] border border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 rounded-xl text-sm text-[#F5F3FF] placeholder-[#52525B] transition-all outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#D4D4D8] transition-colors p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Password strength meter on signup */}
                {page === 'signup' && (
                  <div className="grid grid-cols-4 gap-1.5 mt-2">
                    {[1, 2, 3, 4].map((bar) => (
                      <div
                        key={bar}
                        className={`h-1 rounded-full transition-all ${
                          passwordStrength.score >= bar ? passwordStrength.color : 'bg-[#1E1E2C]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </label>
            )}

            {(page === 'signup' || page === 'recovery') && (
              <label className="form-field block">
                <span className="block text-xs font-medium text-[#D4D4D8] mb-1.5">Confirm password</span>
                <input
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-[#141420] border border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 rounded-xl text-sm text-[#F5F3FF] placeholder-[#52525B] transition-all outline-none"
                />
              </label>
            )}

            {/* Remember Me & Forgot Password Row (Login) */}
            {page === 'login' && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-[#A1A1AA] hover:text-[#F5F3FF] transition-colors">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded bg-[#171722] border-[#292936] text-[#885CF6] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>
                <Link
                  to="/auth/forgot-password"
                  className="text-[#885CF6] hover:text-[#A78BFA] transition-colors font-medium"
                >
                  Forgot password?
                </Link>
              </div>
            )}

            {/* Terms of Service Checkbox (Signup) */}
            {page === 'signup' && (
              <div className="text-xs pt-1">
                <label className="flex items-start gap-2 cursor-pointer text-[#A1A1AA]">
                  <input
                    type="checkbox"
                    required
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded bg-[#171722] border-[#292936] text-[#885CF6] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>
                    I agree to the{' '}
                    <span className="text-[#885CF6] underline">Terms of Service</span> and{' '}
                    <span className="text-[#885CF6] underline">Privacy Policy</span>
                  </span>
                </label>
              </div>
            )}

            {!configured && (
              <p className="auth-message p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-300" role="alert">
                Authentication is not configured. Set the public Supabase URL and publishable key in the frontend environment, and configure the same project in `backend/.env`.
              </p>
            )}

            {auth.authError && (
              <div className="auth-error flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-xs text-red-400" role="alert">
                <AlertCircle size={15} className="shrink-0" />
                <span>{auth.authError}</span>
              </div>
            )}
            {error && (
              <div className="auth-error flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-xs text-red-400" role="alert">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div className="auth-message flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-xs text-emerald-400" role="status">
                <Check size={15} className="shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {authReady}

            {/* Submit Button */}
            <button
              className="button button-primary auth-submit w-full py-2.5 bg-[#885CF6] hover:bg-[#7C3AED] active:scale-[0.99] text-white font-medium text-sm rounded-xl transition-all shadow-[0_4px_16px_rgba(136,92,246,0.35)] disabled:opacity-50 mt-2"
              type="submit"
              disabled={busy || !configured || auth.loading}
            >
              {busy
                ? 'Please wait…'
                : page === 'signup'
                ? 'Create account'
                : page === 'login'
                ? 'Sign in'
                : page === 'forgot-password'
                ? 'Send reset link'
                : 'Update password'}
            </button>
          </form>
        )}

        {/* Footer Navigation Links */}
        <nav className="auth-links flex items-center justify-center mt-6 pt-5 border-t border-[#1E1E2C] text-xs text-[#A1A1AA]" aria-label="Authentication links">
          {page === 'login' && (
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/auth/signup" className="text-[#885CF6] hover:text-[#A78BFA] font-medium transition-colors">
                Sign up
              </Link>
            </p>
          )}
          {page === 'signup' && (
            <p>
              Already have an account?{' '}
              <Link to="/auth/login" className="text-[#885CF6] hover:text-[#A78BFA] font-medium transition-colors">
                Sign in
              </Link>
            </p>
          )}
          {page === 'forgot-password' && (
            <Link to="/auth/login" className="inline-flex items-center gap-1.5 text-[#885CF6] hover:text-[#A78BFA] font-medium transition-colors">
              <ArrowLeft size={13} />
              <span>Back to login</span>
            </Link>
          )}
        </nav>

        {/* Demo Mode Notice */}
        {location.pathname.startsWith('/auth/') && auth.dataMode === 'demo' && (
          <div className="mt-4 p-2.5 rounded-lg bg-[#141420] border border-[#242436] text-[11px] text-[#71717A] text-center">
            Demo mode is active. The existing browser-local workspace remains available.
          </div>
        )}
      </section>
    </main>
  )
}
