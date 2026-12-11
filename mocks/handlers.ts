import { http, HttpResponse, type RequestHandler } from 'msw';
import { companyPage, jobRunPage, jobStatusPage, profile } from './fixtures';

const API = 'http://api.test/api/v1';

/** Default handlers for every backend read; tests override them with server.use(). */
export const handlers: RequestHandler[] = [
  http.put(`${API}/users/me`, () => HttpResponse.json(profile)),
  http.get(`${API}/jobs`, () => HttpResponse.json(jobStatusPage())),
  http.get(`${API}/jobs/:jobId/runs`, () => HttpResponse.json(jobRunPage())),
  http.get(`${API}/companies`, () => HttpResponse.json(companyPage())),
];
