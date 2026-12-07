import { sessionApi } from '@/modules/cms/infrastructure/sessionApi';
import { landingApi } from '@/modules/landing/infrastructure/landingApi';
import { metricsApi } from '@/modules/metrics/infrastructure/metricsApi';
import { postsApi } from '@/modules/posts/infrastructure/postsApi';
import { sitesApi } from '@/modules/sites/infrastructure/sitesApi';

export const apiClient = {
  ...landingApi,
  ...postsApi,
  ...sitesApi,
  ...metricsApi,
  ...sessionApi
};
