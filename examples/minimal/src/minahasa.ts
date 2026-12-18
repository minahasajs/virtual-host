import { defineApp } from 'minahasa';
import { VirtualHost } from '@minahasa.js/virtual-host';

const localhost = new VirtualHost({
  host: 'localhost',
  default: true,
  openapi: {
    enabled: true,
    includeUndocumented: true,
  },
});

const api = new VirtualHost({
  host: 'api.example.com',
  openapi: {
    enabled: true,
    includeUndocumented: true,
  },
});

localhost.get('/', (_request, response) => {
  response.json({ message: 'Hello World' });
});

api.get('/', (_request, response) => {
  response.json({ message: 'Hello API' });
});

export default defineApp({ vhosts: { localhost, api } });
