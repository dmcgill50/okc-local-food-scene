module.exports = {
  launch: {
    headless: true,
    slowMo: 0,
    devtools: false,
    timeout: 60000, // Increase timeout
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-web-security',
      '--allow-running-insecure-content',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding'
    ]
  },
  browserContext: 'default'
};
