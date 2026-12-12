import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fetchCompany } from '@/app/lib/data';
import Company from '@/app/ui/companies/company';
import { CompanySkeleton } from '@/app/ui/skeletons';

type Params = Promise<{ companyId: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(props: {
  params: Params;
}): Promise<Metadata> {
  const { companyId } = await props.params;
  const company = await fetchCompany(companyId);
  return { title: company.name, robots: { index: false, follow: false } };
}

export default function Page(props: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<CompanySkeleton />}>
      <Company params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
