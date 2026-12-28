import { REQUIRED_ENV_VARS } from '../../lib/supabase';

/**
 * Shown when the build carries no Supabase secrets: signing in is impossible, so
 * both the sign-in screen and the manager explain the same thing here.
 */
export default function SetupNotice() {
  return (
    <section className="bc-manage__setup" aria-label="Supabase setup required">
      <h2>这个构建里没有 Supabase 配置</h2>
      <p>
        编辑功能需要一个已建表的 Supabase 项目，并在构建时注入下面两个变量。
        展示页用的是本地示例数据，不受影响。
      </p>
      <ul>
        {REQUIRED_ENV_VARS.map((name) => (
          <li key={name}>
            <code>{name}</code>
          </li>
        ))}
      </ul>
      <p className="bc-manage__setup-note">
        步骤见仓库 README 的 Setup checklist：先跑 <code>supabase/schema.sql</code>，
        再把这两个值加到 GitHub 仓库的 Actions secrets 或本地 <code>.env.local</code>。
      </p>
    </section>
  );
}
