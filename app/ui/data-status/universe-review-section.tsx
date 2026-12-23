import { fetchUniverseChanges } from '@/app/lib/data';
import UniverseReview, {
  parseChangeKind,
} from '@/app/ui/data-status/universe-review';

/** The Universe review section of Data status (003 US2). Renders inside <Suspense>. */
export default async function UniverseReviewSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const kind = parseChangeKind((await searchParams).changeKind);
  const changes = await fetchUniverseChanges(kind);
  return <UniverseReview changes={changes} kind={kind} />;
}
