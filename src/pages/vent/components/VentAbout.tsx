import { HeartHandshake } from 'lucide-react';
import { i18n } from '../../../i18n';

export function VentAbout() {
  return (
    <section className="mb-4 overflow-hidden rounded-3xl bg-gradient-to-br from-tertiary/15 via-surface/80 to-accent/10 p-4 ring-1 ring-tertiary/25 sm:p-5">
      <h2 className="mb-2 flex items-center gap-2 text-base font-semibold">
        <HeartHandshake className="h-5 w-5 text-tertiary" /> {i18n.t('social.whyVentCorner')}
      </h2>
      <div className="max-w-3xl space-y-2 text-sm leading-relaxed">
        <p>
          {i18n.t('social.tradingOne')} <span className="font-semibold">{i18n.t('social.loneliestJobsWorld')}</span>{i18n.t('social.sitAloneFrontScreen')}
          {i18n.t('social.ownEveryWinLoss')}
        </p>
        <p>
          {i18n.t('social.cornerWasCreatedTraders')} <span className="font-semibold">{i18n.t('social.shareWhatTheirMinds')}</span>{i18n.t('social.nobodyHereJudgesRight')}
          {i18n.t('social.justFellowTradersListening')}
        </p>
        <p className="font-medium text-tertiary">{i18n.t('social.letTheseHeartsReach')}</p>
      </div>
    </section>
  );
}
