import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

const LOGIN_STYLES = `
  .developer-login {
    --login-bg: #f1eeea;
    --login-surface: #faf8f5;
    --login-soft: #ebe6e0;
    --login-input: #f4f1ed;
    --login-text: #3f4642;
    --login-muted: #7d827c;
    --login-border: #ddd7cf;
    --login-accent: #66786c;
    --login-on-accent: #faf8f5;
    --login-accent-wash: color-mix(in srgb, var(--login-accent) 9%, transparent);
    --login-error-bg: #f1e6df;
    --login-error-text: #9a5f58;
    --login-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --login-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --login-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    position: relative;
    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    isolation: isolate;
    padding: 32px 16px;
    background:
      radial-gradient(
        ellipse 70% 36% at 50% -8%,
        var(--login-accent-wash),
        transparent 70%
      ),
      var(--login-bg);
    color: var(--login-text);
    color-scheme: light;
  }

  .developer-login,
  .developer-login *,
  .developer-login *::before,
  .developer-login *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .developer-login {
    --login-bg: #26292a;
    --login-surface: #2e3233;
    --login-soft: #373c3c;
    --login-input: #262a2b;
    --login-text: #e6e2db;
    --login-muted: #a3a8a1;
    --login-border: #454a49;
    --login-accent: #9db0a2;
    --login-on-accent: #26292a;
    --login-error-bg: #3d3330;
    --login-error-text: #e2b4ac;
    --login-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .developer-login::before,
  .developer-login::after {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    background: var(--login-accent-wash);
    pointer-events: none;
    content: "";
  }

  .developer-login::before {
    top: -200px;
    right: -140px;
    width: 560px;
    height: 560px;
    opacity: 0.5;
  }

  .developer-login::after {
    top: -110px;
    right: -50px;
    width: 380px;
    height: 380px;
    opacity: 0.9;
  }

  .developer-login .login-panel {
    width: 100%;
    max-width: 480px;
    border: 1px solid var(--login-border);
    border-radius: 32px;
    padding: 48px 44px 40px;
    background: var(--login-surface);
    box-shadow: var(--login-shadow);
    animation: login-rise 480ms var(--login-ease) both;
  }

  @keyframes login-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .developer-login .login-eyebrow {
    margin: 0;
    color: var(--login-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .developer-login .login-title {
    margin: 16px 0 0;
    color: var(--login-text);
    font-family: var(--login-serif);
    font-size: 38px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.12em;
  }

  .developer-login .login-description {
    margin: 12px 0 0;
    color: var(--login-muted);
    font-size: 16px;
    line-height: 1.9;
    letter-spacing: 0.04em;
  }

  .developer-login .login-field {
    margin-top: 28px;
  }

  .developer-login .login-field + .login-field {
    margin-top: 20px;
  }

  .developer-login .login-label {
    display: block;
    color: var(--login-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.18em;
  }

  .developer-login .login-input {
    width: 100%;
    margin-top: 8px;
    border: 1px solid transparent;
    border-radius: 999px;
    padding: 14px 22px;
    background: var(--login-input);
    color: var(--login-text);
    font-size: 17px;
    line-height: 26px;
    letter-spacing: 0.03em;
    outline: none;
    transition:
      border-color 160ms ease,
      background-color 160ms ease;
  }

  .developer-login .login-input::placeholder {
    color: var(--login-muted);
    opacity: 0.8;
  }

  .developer-login .login-input:focus {
    border-color: var(--login-accent);
  }

  .developer-login .login-input:disabled {
    cursor: not-allowed;
    opacity: 0.65;
  }

  .developer-login .login-input:-webkit-autofill,
  .developer-login .login-input:-webkit-autofill:hover,
  .developer-login .login-input:-webkit-autofill:focus {
    -webkit-text-fill-color: var(--login-text);
    -webkit-box-shadow:
      0 0 0 1000px var(--login-input) inset;
    caret-color: var(--login-text);
  }

  .developer-login .login-error {
    margin: 22px 0 0;
    border-radius: 18px;
    padding: 14px 20px;
    background: var(--login-error-bg);
    color: var(--login-error-text);
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: 0.03em;
  }

  .developer-login .login-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 32px;
  }

  .developer-login .login-button {
    display: inline-flex;
    min-height: 46px;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--login-border);
    border-radius: 999px;
    padding: 9px 26px;
    background: var(--login-surface);
    color: var(--login-text);
    font-size: 16px;
    font-weight: 500;
    letter-spacing: 0.08em;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--login-ease);
  }

  .developer-login .login-button:hover:not(:disabled) {
    border-color: var(--login-accent);
    background: var(--login-soft);
  }

  .developer-login .login-button:active:not(:disabled) {
    transform: scale(0.97);
  }

  .developer-login .login-button:focus-visible {
    outline: 2px solid var(--login-accent);
    outline-offset: 3px;
  }

  .developer-login .login-button-primary,
  .developer-login .login-button-primary:hover:not(:disabled) {
    border-color: var(--login-accent);
    background: var(--login-accent);
    color: var(--login-on-accent);
    font-weight: 600;
  }

  .developer-login .login-button-primary:hover:not(:disabled) {
    opacity: 0.92;
  }

  .developer-login .login-button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  @media (max-width: 480px) {
    .developer-login .login-panel {
      border-radius: 24px;
      padding: 36px 24px 28px;
    }

    .developer-login .login-title {
      font-size: 32px;
    }

    .developer-login .login-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .developer-login .login-panel {
      animation: none;
    }

    .developer-login .login-input,
    .developer-login .login-button {
      transition: none;
    }
  }
`;

export default function LoginPage({
  onLogin,
  onClose,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    setError('');
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      if (typeof onLogin === 'function') {
        onLogin();
      }
    } catch (loginError) {
      console.error('登入失敗：', loginError);

      if (
        loginError?.code === 'auth/invalid-credential'
      ) {
        setError('帳號或密碼錯誤。');
      } else if (
        loginError?.code === 'auth/too-many-requests'
      ) {
        setError('嘗試次數過多，請稍後再試。');
      } else if (
        loginError?.code === 'auth/user-not-found'
      ) {
        setError('找不到此帳號。');
      } else {
        setError('登入失敗，請確認帳號與密碼。');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="developer-login">
      <style>{LOGIN_STYLES}</style>

      <form
        onSubmit={handleSubmit}
        className="login-panel"
        aria-labelledby="developer-login-title"
        aria-describedby="developer-login-description"
        aria-busy={isLoading}
      >
        <p className="login-eyebrow">KNOWLEDGE STUDIO</p>

        <h1
          id="developer-login-title"
          className="login-title"
        >
          開發者登入
        </h1>

        <p
          id="developer-login-description"
          className="login-description"
        >
          請登入後進入開發者專區
        </p>

        <div className="login-field">
          <label
            htmlFor="developer-login-email"
            className="login-label"
          >
            帳號
          </label>

          <input
            id="developer-login-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
            className="login-input"
            placeholder="請輸入電子郵件"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            disabled={isLoading}
            required
          />
        </div>

        <div className="login-field">
          <label
            htmlFor="developer-login-password"
            className="login-label"
          >
            密碼
          </label>

          <input
            id="developer-login-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
            className="login-input"
            placeholder="請輸入密碼"
            autoComplete="current-password"
            disabled={isLoading}
            required
          />
        </div>

        {error && (
          <p role="alert" className="login-error">
            {error}
          </p>
        )}

        <div className="login-actions">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="login-button"
          >
            返回首頁
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="login-button login-button-primary"
          >
            {isLoading ? '登入中…' : '登入'}
          </button>
        </div>
      </form>
    </div>
  );
}