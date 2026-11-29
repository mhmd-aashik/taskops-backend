import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 20 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
};

export default function () {
  const res = http.get(
    'https://taskops-backend-aashik-dev.apps.rm3.7wse.p1.openshiftapps.com/health',
  );

  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(0.1);
}
