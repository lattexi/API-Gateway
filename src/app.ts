import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import {createProxyMiddleware} from 'http-proxy-middleware';
import {ClientRequest} from 'http';
import {errorHandler, notFound} from './middlewares';

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan('combined'));
app.disable('x-powered-by');

const services = [
  {
    route: '/api1',
    target: 'https://dummy.example.com/api1',
  },
  {
    route: '/api2',
    target: 'https://dummy.example.com/api2',
  },
  {
    route: '/weather',
    target: 'https://dummy.example.com/api3',
    on: {
      proxyReq: (proxyReq: ClientRequest) => {
        proxyReq.path += '&appid=your_api_key';
      },
    },
  },
];

services.forEach(({route, target, on}) => {
  const proxyOptions = {
    on,
    target,
    changeOrigin: true,
    pathRewrite: {
      [`^${route}`]: '',
    },
    secure: process.env.NODE_ENV === 'production',
  };

  console.log(proxyOptions);
  app.use(route, createProxyMiddleware(proxyOptions));
});

app.use(notFound);
app.use(errorHandler);

export default app;
