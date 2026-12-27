# QA portfolio

A 3D cat café portfolio with a small order form that contains five planted bugs, plus the Playwright tests that cover it.

- `index.html` is the page, `world.js` draws the 3D café and `cafe.js` runs the order form, test cases and bug reports.
- If 3D cannot load, the same content shows as a normal page.

## Run the tests

    npm install
    npx playwright install chromium
    npm test

There are two suites, and a healthy run reports 31 passed:

- `tests/cafe.spec.ts` has the 16 café test cases. Five are marked `test.fail()` because they cover the planted bugs.
- `tests/site.spec.ts` has 15 checks for the website: intro, windows, themes, bug reports, links and screen sizes. It runs with 3D blocked, so it also checks the fallback page.

## Run the API tests

    npm run api              # keep this running
    npm run test:api         # in a second terminal: 6 requests, all pass
    npm run test:api:known   # 2 requests that fail because of planted bugs

You can also import `cafe-api/cafe.postman_collection.json` into Postman and run it there. The API runs on your computer only; GitHub Pages hosts just the website.

## Credits

Tool icons come from [Devicon](https://devicon.dev) and [Lobe Icons](https://lobehub.com/icons), both MIT licensed. The 3D scene uses [three.js](https://threejs.org), also MIT licensed. The logos belong to their owners.
