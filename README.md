# QA portfolio

A one-page portfolio with a small café order form that contains five planted bugs, plus the Playwright tests that cover it.

## Run the tests

    npm install
    npx playwright install chromium
    npm test

There are two suites, and a healthy run reports 29 passed:

- `tests/cafe.spec.ts` has the 16 café test cases. Five are marked `test.fail()` because they cover the planted bugs.
- `tests/site.spec.ts` has 13 checks for the website: intro, menu, themes, bug reports and screen sizes.

## Run the API tests

    npm run api              # keep this running
    npm run test:api         # in a second terminal: 6 requests, all pass
    npm run test:api:known   # 2 requests that fail because of planted bugs

You can also import `cafe-api/cafe.postman_collection.json` into Postman and run it there. The API runs on your computer only; GitHub Pages hosts just the website.

## Credits

Tool icons come from [Devicon](https://devicon.dev) and [Lobe Icons](https://lobehub.com/icons), both MIT licensed. The logos belong to their owners.
