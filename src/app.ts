import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import {createProxyMiddleware, Options} from 'http-proxy-middleware';
import {errorHandler, notFound} from './middlewares';

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan('combined'));
app.disable('x-powered-by');

const services = [
  {
    route: '/api1',
    target: 'https://media2.edu.metropolia.fi/openapi',
  },
  {
    route: '/api2',
    target: 'https://media2.edu.metropolia.fi/media-api',
  },
  {
    route: '/weather',
    target: 'https://api.openweathermap.org',
    changeOrigin: true,
    pathRewrite: (path: string) => {
      const city = path.replace(/^\/weather\//, '');
      return `/data/2.5/weather?q=${city}&appid=7c42463f9762df30e2f0f703a1115cd8`;
    },
  },
];

services.forEach((svc) => {
  const {route, ...rest} = svc;

  const proxyOptions: Options = {
    ...rest,
    changeOrigin: true,
    pathRewrite:
      typeof rest.pathRewrite === 'function'
        ? rest.pathRewrite
        : {[`^${route}`]: ''},
    secure: process.env.NODE_ENV === 'production',
  };

  app.use(route, createProxyMiddleware(proxyOptions));
});

app.use(notFound);
app.use(errorHandler);

export default app;
