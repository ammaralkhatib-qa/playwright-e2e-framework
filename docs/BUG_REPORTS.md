# Bug reports

Defects found while building this suite. Each one is covered by a test marked `test.fail()`:
the suite stays green while the bug exists, and the test turns red the day the bug is fixed,
so the expectation can be flipped back to a normal assertion.

## BUG-01

**Title:** "Reset App State" empties the cart but product buttons still say "Remove"

| Field        | Value                                                                              |
| ------------ | ---------------------------------------------------------------------------------- |
| Application  | Sauce Demo (https://www.saucedemo.com), inventory page                             |
| Severity     | Minor (UI state out of sync with data)                                             |
| Priority     | Medium (users cannot tell what is in the cart)                                     |
| Found by     | `tests/ui/session.spec.ts` - "reset app state also resets the add-to-cart buttons" |
| Reproducible | Always (Chromium, observed on 27-Nov-2026)                                         |

**Steps to reproduce**

1. Sign in as `standard_user`.
2. Click **Add to cart** on "Sauce Labs Backpack". The badge shows 1, the button changes to **Remove**.
3. Open the burger menu and click **Reset App State**.

**Expected:** the cart badge disappears and the backpack button returns to **Add to cart**.

**Actual:** the badge disappears, but the button still says **Remove** until the page is reloaded,
so the page shows the product as "in the cart" while the cart is empty.

## BUG-02

**Title:** `GET /auth/me` returns 500 instead of 401 for a token with a forged signature

| Field        | Value                                                                     |
| ------------ | ------------------------------------------------------------------------- |
| Application  | DummyJSON API (https://dummyjson.com)                                     |
| Severity     | Minor (wrong error class; clients may retry or alert on a "server" fault) |
| Priority     | Low                                                                       |
| Found by     | `tests/api/auth.spec.ts` - "/auth/me with a forged signature ..."         |
| Reproducible | Always (observed on 27-Nov-2026)                                          |

**Steps to reproduce**

1. `POST /auth/login` with the demo user and take `accessToken`.
2. Replace the last 4 characters of the token (the signature part) with `AAAA`.
3. `GET /auth/me` with `Authorization: Bearer <tampered token>`.

**Expected:** `401 Unauthorized`, like a non-JWT token (`{"message":"Invalid/Expired Token!"}`).

**Actual:** `500 Internal Server Error` with `{"message":"invalid signature"}`. An authentication
failure is reported as a server error, and the message reveals token-validation internals.
