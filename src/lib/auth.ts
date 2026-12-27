import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';

/** The parts of the signed-in account the UI needs. */
export interface SessionUser {
  id: string;
  email: string | null;
}

/** How a sign-up attempt ended: either signed in, or waiting for an email link. */
export interface SignUpResult {
  needsEmailConfirmation: boolean;
}

function toUser(session: Session | null): SessionUser | null {
  const user = session?.user;
  if (!user) {
    return null;
  }

  return { id: user.id, email: user.email ?? null };
}

/** Reads the session already stored in the browser, if any. */
export async function readSessionUser(): Promise<SessionUser | null> {
  const {
    data: { session },
  } = await getSupabaseClient().auth.getSession();
  return toUser(session);
}

/** Email + password sign-in. Throws with the provider message on failure. */
export async function signIn(
  email: string,
  password: string,
): Promise<SessionUser> {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  const user = toUser(data.session);
  if (!user) {
    throw new Error('Sign-in returned no session.');
  }

  return user;
}

/**
 * Email + password sign-up. When the project requires email confirmation the
 * caller gets `needsEmailConfirmation: true` and no session yet.
 */
export async function signUp(
  email: string,
  password: string,
): Promise<SignUpResult> {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { needsEmailConfirmation: data.session === null };
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabaseClient().auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Subscribes to sign-in and sign-out events.
 * Returns an unsubscribe function so React effects can clean up.
 */
export function watchSessionUser(
  onChange: (user: SessionUser | null) => void,
): () => void {
  const { data } = getSupabaseClient().auth.onAuthStateChange(
    (_event, session) => {
      onChange(toUser(session));
    },
  );

  return () => {
    data.subscription.unsubscribe();
  };
}

/** The id to write into `user_id`; every insert needs it for Row Level Security. */
export async function requireUserId(): Promise<string> {
  const user = await readSessionUser();
  if (!user) {
    throw new Error('Sign in first — the database only accepts rows for the current user.');
  }

  return user.id;
}
