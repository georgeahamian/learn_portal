const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    // Capture console logs
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
    page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure().errorText));

    console.log('Navigating to page...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
    
    // Get page content for basic check
    const html = await page.content();
    console.log('Body length:', html.length);
    if(html.includes('Vibe Code Quest')) {
        console.log('Title found');
    }

    await browser.close();
  } catch (error) {
    console.error('SCRIPT ERROR:', error);
  }
})();
