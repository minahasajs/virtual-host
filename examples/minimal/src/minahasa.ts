import { defineApp } from 'minahasa';
import { VirtualHost } from '@minahasa.js/virtual-host';

const localhost = new VirtualHost({
  default: true,
  openapi: {
    enabled: true,
    includeUndocumented: true,
  },
});

localhost.get('/', (request, response) => {
  response.json({ host: request.host, message: 'Hello World' });
});

const api = new VirtualHost({
  host: 'localhost.test',
  openapi: {
    enabled: true,
    includeUndocumented: true,
  },
});

api.get('/', (request, response) => {
  response.json({ host: request.host, message: 'Hello API' });
});

export default defineApp({ vhosts: { localhost, api } });
