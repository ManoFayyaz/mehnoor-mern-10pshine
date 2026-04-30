import pino from 'pino';

const logger = pino({
  level: import.meta.env.MODE === 'production' ? 'warn' : 'debug',
  browser: {
    asObject: true,
    write: {
      info: (o) => console.log(`%c[INFO] ${o.msg}`, 'color: #39ff14', o),
      warn: (o) => console.warn(`%c[WARN] ${o.msg}`, 'color: orange', o),
      error: (o) => console.error(`%c[ERROR] ${o.msg}`, 'color: red', o),
      debug: (o) => console.debug(`%c[DEBUG] ${o.msg}`, 'color: cyan', o),
    },
  },
});

export default logger;