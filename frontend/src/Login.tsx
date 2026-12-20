
import { useState, type FormEvent } from 'react';
import {
  ShieldCheck,
  Orbit,
  Eye,
  EyeOff,
} from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';

import { useAuth } from './context/AuthContext';
import { auth } from './firebase';
import './Login.css';

function friendlyError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/email-already-in-use':
      return 'This email already has an account. Please sign in.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export default function Login() {
  const { login, signup, loginWithGoogle } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const isSignup = mode === 'signup';

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (busy) return;

    setError('');
    setMessage('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (isSignup && password !== confirm) {
      setError('Your passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      if (isSignup) {
        await signup(email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (busy) return;

    setError('');
    setMessage('');
    setBusy(true);

    try {
      await loginWithGoogle();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const forgotPassword = async () => {
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Enter your email address first to reset your password.');
      return;
    }

    setBusy(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage('Password reset link sent. Check your email inbox.');
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode(isSignup ? 'login' : 'signup');
    setError('');
    setMessage('');
    setConfirm('');
  };

  return (
    <main className="auth-page">
      <div className="auth-background" />

      <section className="auth-panel">
        <div className="auth-content">

          <div className="auth-brand">
            <div className="auth-brand-mark">
              <Orbit size={34} strokeWidth={1.8} />
            </div>

            <div className="auth-brand-name">
              <h2>ORBIT<span>GUARD</span></h2>
              <p>SPACE SITUATIONAL AWARENESS</p>
            </div>
          </div>

          <div className="auth-heading">
            <div className="auth-eyebrow">
              <span className="status-dot" />
              SECURE MISSION ACCESS
            </div>

            <h1>
              {isSignup ? (
                <>Create your <span>account.</span></>
              ) : (
                <>Welcome <span>back.</span></>
              )}
            </h1>

            <p>
              {isSignup
                ? 'Register to access your orbital monitoring workspace.'
                : 'Sign in to access your orbital monitoring workspace.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            <label className="auth-field">
              <span>EMAIL ADDRESS</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="operator@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
              />
            </label>

            <label className="auth-field">
              <span>PASSWORD</span>
              <div className="password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    isSignup ? 'new-password' : 'current-password'
                  }
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                />

                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {isSignup && (
              <label className="auth-field">
                <span>CONFIRM PASSWORD</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={busy}
                />
              </label>
            )}

            {!isSignup && (
              <div className="auth-options">
                <span className="auth-session">
                  <ShieldCheck size={15} />
                  Secure session
                </span>

                <button
                  type="button"
                  className="forgot-link"
                  onClick={forgotPassword}
                  disabled={busy}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="auth-success" role="status">
                {message}
              </div>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy
                ? 'PLEASE WAIT...'
                : isSignup
                  ? 'CREATE ACCOUNT'
                  : 'SIGN IN TO ORBITGUARD'}
            </button>
          </form>

          <div className="auth-separator">
            <span>OR CONTINUE WITH</span>
          </div>

          <button
            className="auth-google"
            type="button"
            onClick={google}
            disabled={busy}
          >
            <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12 13.6 17.7 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/>
              <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"/>
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>
            </svg>
            Continue with Google
          </button>

          <p className="auth-switch">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button type="button" onClick={switchMode}>
              {isSignup ? 'Sign in' : 'Create account'}
            </button>
          </p>

          <div className="auth-footer">
            <ShieldCheck size={14} />
            <span>Protected access · OrbitGuard Mission Control</span>
          </div>

        </div>
      </section>

      <div className="auth-image-caption">
        <span className="caption-line" />
        <span>EARTH · LOW EARTH ORBIT</span>
      </div>

      <div className="auth-version">ORBITGUARD // SECURE PORTAL</div>
    </main>
  );
}
