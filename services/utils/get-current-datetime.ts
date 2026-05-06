function getCurrentDatetime(): string {
  return new Date().toISOString();
}

module.exports = getCurrentDatetime;

export {};
