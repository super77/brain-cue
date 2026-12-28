import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { readSessionUser, signOut, type SessionUser } from '../lib/auth';
import SignInPanel from './manage/SignInPanel';
import SetupNotice from './manage/SetupNotice';
import './ManageView.css';

interface SignInViewProps {
  /** The account is live: go straight to the manager. */
  onSignedIn: () => void;
  /** Already signed in in this browser: skip the form, go to the manager. */
  onOpenManager: () => void;
}

/**
 * Stand-alone sign-in screen, reached from the header's "Sign in" link.
 *
 * It is a view of its own rather than a block inside the manager, so the login
 * form appears exactly where the link promises to take you. The manager keeps a
 * short prompt that points back here instead of rendering a second copy.
 */
export default function SignInView({ onSignedIn, onOpenManager }: SignInViewProps) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let active = true;
    readSessionUser()
      .then((found) => {
        if (active) {
          setUser(found);
        }
      })
      .catch(() => {
        /* A failed session read only costs the shortcut below; the form still works. */
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    try {
      await signOut();
      setUser(null);
      setNotice('已退出登录。');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '退出失败，请重试。');
    }
  }

  return (
    <main className="bc-manage" id="signin">
      <div className="bc-container">
        {notice ? (
          <p className="bc-manage__notice bc-manage__notice--info" role="status">
            {notice}
          </p>
        ) : null}

        {!isSupabaseConfigured ? (
          <SetupNotice />
        ) : checking ? (
          <p className="bc-manage__lead">正在读取登录状态…</p>
        ) : user ? (
          <section className="bc-manage__gate" aria-label="Already signed in">
            <span className="bc-eyebrow">Account</span>
            <h2>已登录。</h2>
            <p>
              当前账号：<strong>{user.email ?? user.id}</strong>
            </p>
            <div className="bc-manage__form-actions">
              <button
                className="bc-btn bc-btn--primary"
                type="button"
                onClick={onOpenManager}
              >
                打开知识库管理
              </button>
              <button className="bc-manage__link" type="button" onClick={handleSignOut}>
                退出登录
              </button>
            </div>
          </section>
        ) : (
          <SignInPanel onSignedIn={onSignedIn} />
        )}
      </div>
    </main>
  );
}
