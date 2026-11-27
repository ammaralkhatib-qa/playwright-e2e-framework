import { test, expect } from '../../src/fixtures';
import { expectSchema } from '../../src/api/expectSchema';
import { ErrorResponseSchema, LoginResponseSchema, UserSchema } from '../../src/api/schemas';
import { apiUser } from '../../data/api';

test.describe('Auth API', () => {
  test('login returns access and refresh tokens', { tag: '@smoke' }, async ({ api }) => {
    const response = await api.login(apiUser);

    const body = await expectSchema(response, 200, LoginResponseSchema);
    expect(body.username).toBe(apiUser.username);
    expect(body.accessToken).not.toBe(body.refreshToken);
  });

  const invalidLogins = [
    {
      title: 'wrong password',
      credentials: { username: apiUser.username, password: 'not-the-password' },
      message: 'Invalid credentials',
    },
    {
      title: 'unknown user',
      credentials: { username: 'no_such_user_qa', password: apiUser.password },
      message: 'Invalid credentials',
    },
    {
      title: 'missing username and password',
      credentials: {},
      message: 'Username and password required',
    },
  ];

  for (const { title, credentials, message } of invalidLogins) {
    test(`login is rejected with 400: ${title}`, { tag: '@regression' }, async ({ api }) => {
      const response = await api.login(credentials);

      const body = await expectSchema(response, 400, ErrorResponseSchema);
      expect(body.message).toBe(message);
    });
  }

  test('/auth/me returns the signed-in user', { tag: '@smoke' }, async ({ authedApi }) => {
    const response = await authedApi.me();

    const user = await expectSchema(response, 200, UserSchema);
    expect(user.username).toBe(apiUser.username);
  });

  test('/auth/me without a token is rejected with 401', { tag: '@regression' }, async ({ api }) => {
    const response = await api.me();

    const body = await expectSchema(response, 401, ErrorResponseSchema);
    expect(body.message).toBe('Access Token is required');
  });

  test(
    '/auth/me with a non-JWT token is rejected with 401',
    { tag: '@regression' },
    async ({ api }) => {
      const response = await api.withToken('not-a-token').me();

      const body = await expectSchema(response, 401, ErrorResponseSchema);
      expect(body.message).toBe('Invalid/Expired Token!');
    },
  );

  test(
    '/auth/me with a forged signature is rejected with 401',
    {
      tag: '@regression',
      annotation: { type: 'known defect', description: 'docs/BUG_REPORTS.md#bug-02' },
    },
    async ({ api, accessToken }) => {
      // Known defect: the API answers 500 "invalid signature" instead of 401.
      test.fail();
      const forged = `${accessToken.slice(0, -4)}AAAA`;

      const response = await api.withToken(forged).me();

      await expectSchema(response, 401, ErrorResponseSchema);
    },
  );
});
