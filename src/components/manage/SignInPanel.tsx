import { useState, type FormEvent } from 'react';
import { signIn, signUp } from '../../lib/auth';

interface SignInPanelProps {
  /** Called once the account is live, so the parent can clear old notices. */
  onSignedIn: () => void;
}

type Mode = 'signin' | 'signup';

const MIN_PASSWORD_LENGTH = 6;

/**
 * Email + password form for the managed data.
 * Sign-up is offered inline because a brand-new project usually has no user yet.
 */
export default function SignInPanel({ onSignedIn }: SignInPanelProps) {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`密码至少 ${MIN_PASSWORD_LENGTH} 位。`);
      return;
    }

    setBusy(true);
    try {
      if (isSignUp) {
        const result = await signUp(email.trim(), password);
        if (result.needsEmailConfirmation) {
          setInfo('账号已创建，请到邮箱点确认链接，再回来登录。');
        } else {
          onSignedIn();
        }
      } else {
        await signIn(email.trim(), password);
        onSignedIn();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '登录失败，请重试。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="bc-manage__signin" aria-label="Sign in">
      <div className="bc-manage__signin-copy">
        <span className="bc-eyebrow">Account</span>
        <h2>Sign in to edit your own notes.</h2>
        <p>
          数据按账号隔离：登录后只会读到、改到你自己的科目与知识点，别人看不到，
          也不需要相信前端的任何校验——权限写在数据库的策略里。
        </p>
      </div>

      <form className="bc-manage__form" onSubmit={handleSubmit}>
        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-email">
            邮箱
          </label>
          <input
            id="bc-email"
            className="bc-input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="bc-field">
          <label className="bc-field__label" htmlFor="bc-password">
            密码
          </label>
          <input
            id="bc-password"
            className="bc-input"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <span className="bc-field__hint">至少 {MIN_PASSWORD_LENGTH} 位。</span>
        </div>

        {error ? (
          <p className="bc-manage__form-message bc-manage__form-message--error" role="alert">
            {error}
          </p>
        ) : null}

        {info ? (
          <p className="bc-manage__form-message" role="status">
            {info}
          </p>
        ) : null}

        <div className="bc-manage__form-actions">
          <button className="bc-btn bc-btn--primary" type="submit" disabled={busy}>
            {busy ? '处理中…' : isSignUp ? '创建账号' : '登录'}
          </button>
          <button
            className="bc-manage__link"
            type="button"
            onClick={() => {
              setMode(isSignUp ? 'signin' : 'signup');
              setError(null);
              setInfo(null);
            }}
          >
            {isSignUp ? '已有账号，去登录' : '第一次用？创建账号'}
          </button>
        </div>
      </form>
    </section>
  );
}
