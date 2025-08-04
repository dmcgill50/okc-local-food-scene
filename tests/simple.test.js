const puppeteer = require('puppeteer');
const path = require('path');

describe('Homepage Sanity Check', () => {
  let browser;
  let page;

  beforeAll(async () => {
    console.log('🚀 Launching Puppeteer in headed mode...');
    
    // Launch in headed mode so you can see the browser
    browser = await puppeteer.launch({
      headless: false,
      slowMo: 250, // Slow down actions by 250ms for better visibility
      devtools: false,
      args: ['--start-maximized']
    });
    page = await browser.newPage();
    
    // Set viewport to a reasonable size
    await page.setViewport({ width: 1200, height: 800 });
    
    console.log('📁 Loading HTML file...');
    // Load the HTML file once for all tests
    const htmlPath = `file://${path.resolve(__dirname, '../public/index.html')}`;
    await page.goto(htmlPath, { waitUntil: 'domcontentloaded' });
    console.log('✅ Page loaded successfully');
  }, 90000); // 90 second timeout for setup

  afterAll(async () => {
    if (browser) {
      console.log('🔒 Closing browser...');
      await browser.close();
    }
  });

  test('should load the homepage and display correct title and header', async () => {
    // Check page title
    const title = await page.title();
    expect(title).toBe('Local Food Scene - OKC');

    // Check main header
    const headerText = await page.$eval('h1', header => header.textContent);
    expect(headerText).toBe("OKC's Local Food Scene");

    // Check subtitle
    const subtitleText = await page.$eval('header p', p => p.textContent);
    expect(subtitleText).toBe('A community-powered guide to the best local eats.');
  });

  test('should display main action buttons', async () => {
    // Check Add New Spot button
    const addRestaurantBtn = await page.$('#addRestaurantBtn');
    expect(addRestaurantBtn).toBeTruthy();
    
    const addRestaurantBtnText = await page.$eval('#addRestaurantBtn', btn => btn.textContent.trim());
    expect(addRestaurantBtnText).toBe('+ Add New Spot');

    // Check Suggest Spot button
    const suggestSpotBtn = await page.$('#suggestSpotBtn');
    expect(suggestSpotBtn).toBeTruthy();
    
    const suggestSpotBtnText = await page.$eval('#suggestSpotBtnText', span => span.textContent.trim());
    expect(suggestSpotBtnText).toBe('✨ Suggest a New Spot');
  });

  test('should display search and filter controls', async () => {
    // Check search input
    const searchInput = await page.$('#searchInput');
    expect(searchInput).toBeTruthy();
    
    const searchPlaceholder = await page.$eval('#searchInput', input => input.placeholder);
    expect(searchPlaceholder).toBe('Search by name...');

    // Check cuisine filter
    const cuisineFilter = await page.$('#cuisineFilter');
    expect(cuisineFilter).toBeTruthy();

    // Check sort control
    const sortControl = await page.$('#sortControl');
    expect(sortControl).toBeTruthy();
  });

  test('should have empty state element and restaurant list container', async () => {
    // Check the main restaurant list container exists
    const restaurantList = await page.$('#restaurantList');
    expect(restaurantList).toBeTruthy();
    
    // Check if empty state element exists
    const emptyState = await page.$('#emptyState');
    expect(emptyState).toBeTruthy();
    
    // Verify the empty state message
    const emptyStateText = await page.$eval('#emptyState h3', h3 => h3.textContent);
    expect(emptyStateText).toBe('No spots found!');
    
    // Debug: Let's see what's actually in the restaurant list
    const debugInfo = await page.evaluate(() => {
      const list = document.getElementById('restaurantList');
      return {
        childCount: list ? list.children.length : 0,
        innerHTML: list ? list.innerHTML.substring(0, 200) : 'not found'
      };
    });
    console.log('🔍 Restaurant list debug:', debugInfo);
  });

  test('should have modal structures in place', async () => {
    // Check form modal
    const formModal = await page.$('#formModal');
    expect(formModal).toBeTruthy();

    // Check delete modal
    const deleteModal = await page.$('#deleteModal');
    expect(deleteModal).toBeTruthy();

    // Check AI modal
    const aiModal = await page.$('#aiModal');
    expect(aiModal).toBeTruthy();
  });

  test('should open and close modal correctly', async () => {
    // Test opening the add restaurant modal
    await page.click('#addRestaurantBtn');
    
    // Wait a bit for the modal animation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check modal title
    const modalTitle = await page.$eval('#modalTitle', title => title.textContent);
    expect(modalTitle).toBe('Add a New Local Spot');

    // Check if modal is visible by checking if it doesn't have pointer-events-none class
    const modalClasses = await page.$eval('#formModal', modal => modal.className);
    expect(modalClasses).not.toContain('pointer-events-none');

    // Close the modal by clicking cancel
    await page.click('#cancelBtn');
    
    // Wait for animation
    await new Promise(resolve => setTimeout(resolve, 500));
  });

  test('should have required form fields when modal is open', async () => {
    // Open modal first
    await page.click('#addRestaurantBtn');
    await new Promise(resolve => setTimeout(resolve, 300));

    // Check form fields exist
    const nameInput = await page.$('#name');
    expect(nameInput).toBeTruthy();

    const cuisineInput = await page.$('#cuisine');
    expect(cuisineInput).toBeTruthy();

    const neighborhoodSelect = await page.$('#neighborhood');
    expect(neighborhoodSelect).toBeTruthy();

    const notesTextarea = await page.$('#notes');
    expect(notesTextarea).toBeTruthy();

    // Check star rating inputs
    const starRatings = await page.$$('.star-rating input[type="radio"]');
    expect(starRatings).toHaveLength(5);

    // Close modal
    await page.click('#cancelBtn');
    await new Promise(resolve => setTimeout(resolve, 300));
  });

  test('should have proper CSS styling loaded', async () => {
    // Check if body has background styling (Tailwind CSS loaded)
    const bodyBgColor = await page.$eval('body', body => {
      const styles = window.getComputedStyle(body);
      return styles.backgroundColor;
    });
    
    // Should have a background color (not transparent/default)
    expect(bodyBgColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(bodyBgColor).not.toBe('transparent');

    // Check if custom font family is applied
    const bodyFontFamily = await page.$eval('body', body => {
      const styles = window.getComputedStyle(body);
      return styles.fontFamily;
    });
    
    expect(bodyFontFamily).toContain('Inter');
  });
});
