import { defineApp } from 'minahasa';
import { VirtualHost } from '@minahasa.js/virtual-host';

const localhost = new VirtualHost({
  default: true,
  openapi: {
    enabled: true,
    includeUndocumented: true,
  },
});

localhost.get('/', (_request, response) => {
  response.status(200).json({
    success: true,
    message: `Welcome to ${process.env['APP_NAME']}`,
  });
});

export default defineApp({
  vhosts: { localhost },
});
