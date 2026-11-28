import { Injectable } from '@nestjs/common';

export interface GetHealthType {
  status: string;
  timestamp: string;
}

@Injectable()
export class AppService {
  getHello() {
    return {
      application: 'TaskOps',
      environment: process.env.NODE_ENV || 'development',
      message: 'Welcome to TaskOps API',
    };
  }

  getHealth(): GetHealthType {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
