import { HeartHandshake } from 'lucide-react';
import { i18n } from '../../../i18n';

export function VentNotice() {
  return (
    <div className="space-y-1.5 rounded-2xl bg-surface-2/60 p-3 text-xs leading-relaxed text-muted ring-1 ring-border/50">
      <p className="flex items-center gap-1.5 font-semibold text-text">
        <HeartHandshake className="h-4 w-4 text-tertiary" /> {i18n.t('social.beforePosting')}
      </p>
      <p>{i18n.t('social.anonymousPostsDoNot')}</p>
      <p>{i18n.t('social.doNotPostBroker')}</p>
      <p>{i18n.t('social.sadBoredBlamingYourself')}</p>
      <p>{i18n.t('social.ifFeelTrulyStuck')}</p>
    </div>
  );
}
