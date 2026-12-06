import { i18n } from '../../i18n';
export function SetupMissingPage() {
  return (
    <div className="mx-auto max-w-xl p-8 text-sm leading-6">
      <h1 className="mb-3 text-xl font-semibold">{i18n.t('social.supabaseNotConfigured')}</h1>
      <p className="text-muted">
        {i18n.t('social.missingEnvironmentVariables')} <code>VITE_SUPABASE_URL</code> {i18n.t('social.and')} <code>VITE_SUPABASE_ANON_KEY</code>{i18n.t('social.runLocallyCopy')}{' '}
        <code>.env.example</code> {i18n.t('social.to')} <code>.env</code> {i18n.t('social.fillValuesGithubAdd')}
        Secrets and variables → Actions.
      </p>
    </div>
  );
}
