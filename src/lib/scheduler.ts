import cron from 'node-cron';
import { refreshMatches } from './refresh';
import { settleCompletedMatches } from './settle';

let initialized = false;

export function startScheduler() {
  if (initialized) return;
  initialized = true;

  cron.schedule('*/15 * * * *', async () => {
    console.log('[Scheduler] Running match refresh + settlement...');
    try {
      const { upserted, error } = await refreshMatches();
      if (error) {
        console.warn('[Scheduler] Refresh warning:', error);
      } else {
        console.log(`[Scheduler] Upserted ${upserted} matches`);
      }

      const { matchesSettled, betsSettled } = await settleCompletedMatches();
      if (betsSettled > 0) {
        console.log(`[Scheduler] Settled ${betsSettled} bets across ${matchesSettled} matches`);
      }
    } catch (err) {
      console.error('[Scheduler] Error:', err);
    }
  });

  console.log('[Scheduler] Started — runs every 15 minutes');

  // Run once immediately on startup
  setTimeout(async () => {
    try {
      await refreshMatches();
      await settleCompletedMatches();
    } catch {
      // startup refresh failure is non-fatal
    }
  }, 3000);
}
