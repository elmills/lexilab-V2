const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // Navigate to flashcards page
  await page.goto('https://lexilab.blueboatsolutions.com/study/flashcards?week=1&category=literary');

  // Wait for page to load
  await page.waitForTimeout(3000);

  // Get background color of main element
  const mainBgColor = await page.evaluate(() => {
    const main = document.querySelector('main');
    return main ? window.getComputedStyle(main).backgroundColor : 'not found';
  });

  // Get flashcard gradient classes
  const flashcardClasses = await page.evaluate(() => {
    const flashcard = document.querySelector('[class*="bg-gradient"]');
    return flashcard ? flashcard.className : 'not found';
  });

  // Take screenshot
  await page.screenshot({ path: 'flashcard-screenshot.png', fullPage: true });

  console.log('Main background color:', mainBgColor);
  console.log('Flashcard classes:', flashcardClasses);
  console.log('Screenshot saved to flashcard-screenshot.png');

  await browser.close();
})();
