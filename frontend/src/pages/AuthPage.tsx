
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Orbit,
  ArrowRight
} from "lucide-react";

export default function AuthPage() {
  const { login, signup, loginWithGoogle } = useAuth();

  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
    } catch (err: unknown) {
      const error = err as { code?: string };

      switch (error.code) {
        case "auth/email-already-in-use":
          setError("This email is already registered.");
          break;
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;
        case "auth/weak-password":
          setError("Password must contain at least 6 characters.");
          break;
        case "auth/invalid-credential":
          setError("Incorrect email or password.");
          break;
        case "auth/popup-closed-by-user":
          setError("Google sign-in was cancelled.");
          break;
        default:
          setError("Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      await loginWithGoogle();
    } catch {
      setError("Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-background">
        <div className="auth-glow" />
        <div className="auth-grid" />
      </div>

      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Orbit size={25} />
          </div>
          <div>
            <strong>ORBITGUARD</strong>
            <span>MISSION CONTROL</span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-heading">
            <div className="auth-shield">
              <ShieldCheck size={24} />
            </div>

            <div className="auth-eyebrow">
              SECURE ACCESS PORTAL
            </div>

            <h1>
              {isSignup ? "Join the mission." : "Welcome back."}
            </h1>

            <p>
              {isSignup
                ? "Create your Operations Crew account."
                : "Sign in to access your orbital command centre."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label>Email address</label>

            <div className="auth-input-wrap">
              <Mail size={17} />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="commander@example.com"
                required
              />
            </div>

            <label>Password</label>

            <div className="auth-input-wrap">
              <Lock size={17} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeOff size={17} />
                  : <Eye size={17} />}
              </button>
            </div>

            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create account"
                  : "Access mission control"}

              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <button
            className="google-button"
            onClick={handleGoogle}
            disabled={loading}
            type="button"
          >
            <span className="google-g">G</span>
            Continue with Google
          </button>

          <div className="auth-switch">
            {isSignup
              ? "Already have an account?"
              : "New to OrbitGuard?"}

            <button
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
              type="button"
            >
              {isSignup ? "Sign in" : "Create account"}
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <ShieldCheck size={14} />
          SECURE OPERATIONS CREW ACCESS
        </div>

        <div className="auth-disclaimer">
          OrbitGuard is a research and simulation platform.
        </div>
      </div>
    </div>
  );
}
