function write(level, message, meta) {
  const payload = meta ? ` ${JSON.stringify(meta, Object.getOwnPropertyNames(meta))}` : '';
  console[level](`[${new Date().toISOString()}] ${message}${payload}`);
}

const appLogger = {
  info(message, meta) {
    write('log', message, meta);
  },
  error(message, meta) {
    write('error', message, meta);
  },
};

const timeLogger = {
  start(label) {
    console.time(label);
  },
  end(label) {
    console.timeEnd(label);
  },
};

module.exports = {
  appLogger,
  timeLogger,
};
