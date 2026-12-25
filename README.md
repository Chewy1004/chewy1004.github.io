# QA portfolio

A one-page portfolio with a small café order form that contains five planted bugs, plus the Playwright tests that cover it.

## Run the tests

    npm install
    npx playwright install chromium
    npm test

Sixteen tests run. Five are marked `test.fail()` because they cover the planted bugs, so a healthy run reports 16 passed.

## Run the API tests

    npm run api              # keep this running
    npm run test:api         # in a second terminal: 6 requests, all pass
    npm run test:api:known   # 2 requests that fail because of planted bugs

You can also import `cafe-api/cafe.postman_collection.json` into Postman and run it there. The API runs on your computer only; GitHub Pages hosts just the website.

## Put it online with GitHub Pages

1. Create a public repository named `YOUR-USERNAME.github.io`.
2. Upload everything in this folder, including `.github`.
3. Open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`.
4. After a minute or two the site is at `https://YOUR-USERNAME.github.io`.
