import { fetchCoverage, fetchCoverageListings } from '@/app/lib/data';
import PriceCoverage, {
  parsePriceIssue,
} from '@/app/ui/data-status/price-coverage';

type SearchParams = Record<string, string | string[] | undefined>;

function parsePage(raw: string | string[] | undefined): number {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(value) && value > 0 ? value : 0;
}

/** The Price coverage section of Data status (003 US5). Renders inside <Suspense>. */
export default async function PriceCoverageSection({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const issue = parsePriceIssue(params.priceIssue);
  const [summary, listings] = await Promise.all([
    fetchCoverage(),
    fetchCoverageListings(issue, parsePage(params.pricePage)),
  ]);
  return <PriceCoverage summary={summary} issue={issue} listings={listings} />;
}
