/** Build time only: what the land is made of. A new post or lab entry grows a new peak by itself. */
import { labSpec } from '../../data/site';
import { uHeight, uMap } from '../../data/lab/rack';
import { isoDate } from '../../components/ui/format';
import { getPostMetas } from '../content';
import { day, type LandData } from './shape';

export async function landData(): Promise<LandData> {
  const posts = await getPostMetas();
  // A lab entry that only points at its own write-up is the same piece of work: count it once.
  const written = new Set<string>(posts.map((post) => post.href));
  const entries = labSpec.changelog.filter((entry) => !entry.href || !written.has(entry.href));
  return {
    days: [...posts.map((post) => day(isoDate(post.date))), ...entries.map((entry) => day(entry.date))].sort((a, b) => a - b),
    units: uMap.map((span) => (span.device ? '1' : '0').repeat(uHeight(span.u))).join('')
  };
}
