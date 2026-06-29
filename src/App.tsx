import React, { useState, useEffect, useRef } from 'react';
import './App.css';

interface FormErrors {
  email?: string;
  password?: string;
}

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  
  // Theme state: dark or light
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // References for focus management
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  // Apply theme class to HTML root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Set page meta details on load
  useEffect(() => {
    document.title = "Secure Portal Login";
    
    // Add meta description if it doesn't exist
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', 'Access your secure user dashboard. Enter your email and password to log in.');

    // Auto-focus email input on load
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Returns validity and the errors object directly to avoid stale state read bugs
  const validateForm = (trimmedEmail: string): { isValid: boolean; tempErrors: FormErrors } => {
    const tempErrors: FormErrors = {};
    let isValid = true;

    // Validate email
    if (!trimmedEmail) {
      tempErrors.email = 'Email address is required.';
      isValid = false;
    } else {
      // Robust regex validation matching standard specs
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(trimmedEmail)) {
        tempErrors.email = 'Please enter a valid email address.';
        isValid = false;
      }
    }

    // Validate password
    if (!password) {
      tempErrors.password = 'Password is required.';
      isValid = false;
    } else if (password.length < 8) {
      tempErrors.password = 'Password must be at least 8 characters long.';
      isValid = false;
    }

    setErrors(tempErrors);
    return { isValid, tempErrors };
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus('idle');
    setSubmitMessage('');

    // Normalize email inputs to prevent case sensitivity issues
    const normalizedEmail = email.trim().toLowerCase();

    // Use returned local errors object to resolve async state reading bug
    const { isValid, tempErrors } = validateForm(normalizedEmail);

    if (!isValid) {
      if (tempErrors.email) {
        emailInputRef.current?.focus();
      } else if (tempErrors.password) {
        passwordInputRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);

    // Mock API authentication call
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Simulating a successful login with specific mock credentials
      // Using normalizedEmail instead of raw email state
      if (normalizedEmail === 'demo@example.com' && password === 'Password123!') {
        setSubmitStatus('success');
        setSubmitMessage('Login successful! Redirecting to dashboard...');
        // Clear fields on success
        setEmail('');
        setPassword('');
        setErrors({});
      } else {
        setSubmitStatus('error');
        setSubmitMessage('Invalid email or password. Please try again.');
        // Focus password input on failure
        passwordInputRef.current?.focus();
      }
    } catch (err) {
      setSubmitStatus('error');
      setSubmitMessage('A connection error occurred. Please check your internet connection.');
    } finally {
      setIsSubmitting(false);
      // Focus the status alert when it appears
      setTimeout(() => {
        alertRef.current?.focus();
      }, 50);
    }
  };

  // Gracefully handle mock clicks so they don't break page history or trigger screen reader issues
  const handleMockClick = (e: React.MouseEvent<HTMLAnchorElement>, featureName: string) => {
    e.preventDefault();
    setSubmitStatus('error');
    setSubmitMessage(`The "${featureName}" feature is not active in this demo.`);
    setTimeout(() => {
      alertRef.current?.focus();
    }, 50);
  };

  return (
    <div className="app-container">
      {/* Accessibility enhancement: Theme toggle */}
      <button 
        type="button" 
        className="theme-toggle-btn" 
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? (
          <>
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z"/>
            </svg>
            <span>Light Mode</span>
          </>
        ) : (
          <>
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 .278a.768.768 0 0 1 .08.858 7.208 7.208 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277.527 0 1.04-.055 1.533-.16a.787.787 0 0 1 .81.316.733.733 0 0 1-.031.893A8.349 8.349 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.752.752 0 0 1 6 .278z"/>
            </svg>
            <span>Dark Mode</span>
          </>
        )}
      </button>

      <main className="login-card">
        <header className="card-header">
          <div className="logo-icon-container" aria-hidden="true">
            <svg className="logo-icon" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h1 className="card-title">Welcome Back</h1>
          <p className="card-subtitle">Enter your credentials to access your account</p>
        </header>

        {/* Global submission alerts */}
        {submitStatus !== 'idle' && (
          <div
            ref={alertRef}
            tabIndex={-1}
            className={`alert ${submitStatus === 'success' ? 'alert-success' : 'alert-error'}`}
            role="alert"
            aria-live="polite"
          >
            {submitStatus === 'success' ? (
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
              </svg>
            ) : (
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 4.995z"/>
              </svg>
            )}
            <span>{submitMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate aria-busy={isSubmitting}>
          {/* Email input field */}
          <div className="form-group">
            <label htmlFor="email-input" className="form-label">
              <span>Email Address</span>
            </label>
            <div className="input-wrapper">
              <input
                ref={emailInputRef}
                id="email-input"
                type="email"
                className={`form-input ${errors.email ? 'input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="name@domain.com"
                autoComplete="email"
                required
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                disabled={isSubmitting}
              />
            </div>
            {errors.email && (
              <span id="email-error" className="error-msg" role="alert">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4zm.002 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>
                </svg>
                {errors.email}
              </span>
            )}
          </div>

          {/* Password input field */}
          <div className="form-group">
            <label htmlFor="password-input" className="form-label">
              <span>Password</span>
            </label>
            <div className="input-wrapper">
              <input
                ref={passwordInputRef}
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                className={`form-input form-input-with-icon ${errors.password ? 'input-error' : ''}`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                disabled={isSubmitting}
              >
                {showPassword ? (
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <span id="password-error" className="error-msg" role="alert">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4zm.002 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>
                </svg>
                {errors.password}
              </span>
            )}
          </div>

          {/* Form Options (Remember me & Forgot Password) */}
          <div className="form-options">
            <label className="checkbox-label" htmlFor="remember-checkbox">
              <input
                id="remember-checkbox"
                type="checkbox"
                className="form-checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
              />
              <span>Remember me</span>
            </label>
            <a 
              href="#forgot-password" 
              className="forgot-link"
              onClick={(e) => handleMockClick(e, 'Forgot Password')}
            >
              Forgot password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting}
            aria-disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" aria-hidden="true"></span>
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <footer className="card-footer">
          <p>
            Don't have an account?{' '}
            <a 
              href="#register" 
              className="footer-link"
              onClick={(e) => handleMockClick(e, 'Registration')}
            >
              Sign up
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
