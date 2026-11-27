/**
 * Public demo accounts published on the Sauce Demo login page.
 * These are not secrets: the site exists for test-automation practice.
 */
export const DEMO_PASSWORD = 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password: DEMO_PASSWORD },
  lockedOut: { username: 'locked_out_user', password: DEMO_PASSWORD },
} as const;

export interface LoginErrorCase {
  title: string;
  username: string;
  password: string;
  expectedError: string;
}

/** Negative login cases (equivalence partitions: locked account, wrong secret, missing fields). */
export const invalidLoginCases: LoginErrorCase[] = [
  {
    title: 'locked-out user is rejected',
    username: users.lockedOut.username,
    password: DEMO_PASSWORD,
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    title: 'wrong password is rejected',
    username: users.standard.username,
    password: 'wrong_password',
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'unknown username is rejected',
    username: 'unknown_user',
    password: DEMO_PASSWORD,
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'empty username and password',
    username: '',
    password: '',
    expectedError: 'Epic sadface: Username is required',
  },
  {
    title: 'empty password',
    username: users.standard.username,
    password: '',
    expectedError: 'Epic sadface: Password is required',
  },
  {
    title: 'password is case-sensitive',
    username: users.standard.username,
    password: DEMO_PASSWORD.toUpperCase(),
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
];
