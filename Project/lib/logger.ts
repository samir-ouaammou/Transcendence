import winston from 'winston';
import 'winston-logstash';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    new (winston.transports as any).Logstash({
      port: 5044,
      host: process.env.LOGSTASH_HOST || 'logstash',
      ssl_enable: false,
      max_connect_retries: -1,
    }),
  ],
});

export default logger;
