import { http, HttpResponse, type RequestHandler } from 'msw';
import {
  companyDetail,
  companyPage,
  coverageCompanyPage,
  coverageListingPage,
  coverageSummary,
  factTable,
  jobRunPage,
  jobStatusPage,
  marketMeasures,
  metricPage,
  priceSeries,
  profile,
  universeChangePage,
} from './fixtures';

const API = 'http://api.test/api/v1';

/** Default handlers for every backend read; tests override them with server.use(). */
export const handlers: RequestHandler[] = [
  http.put(`${API}/users/me`, () => HttpResponse.json(profile)),
  http.get(`${API}/jobs`, () => HttpResponse.json(jobStatusPage())),
  http.get(`${API}/jobs/:jobId/runs`, () => HttpResponse.json(jobRunPage())),
  http.get(`${API}/companies`, () => HttpResponse.json(companyPage())),
  http.get(`${API}/companies/:companyId`, () =>
    HttpResponse.json(companyDetail()),
  ),
  http.get(`${API}/companies/:companyId/facts`, () =>
    HttpResponse.json(factTable()),
  ),
  http.get(`${API}/companies/:companyId/market-measures`, () =>
    HttpResponse.json(marketMeasures()),
  ),
  http.get(`${API}/listings/:listingId/prices`, () =>
    HttpResponse.json(priceSeries()),
  ),
  http.get(`${API}/metrics`, () => HttpResponse.json(metricPage())),
  http.get(`${API}/coverage`, () => HttpResponse.json(coverageSummary())),
  http.get(`${API}/coverage/companies`, () =>
    HttpResponse.json(coverageCompanyPage()),
  ),
  http.get(`${API}/coverage/listings`, () =>
    HttpResponse.json(coverageListingPage()),
  ),
  http.get(`${API}/universe-changes`, () =>
    HttpResponse.json(universeChangePage()),
  ),
];
