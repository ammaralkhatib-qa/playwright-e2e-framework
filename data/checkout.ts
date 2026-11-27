export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const validCustomer: CustomerInfo = {
  firstName: 'Jane',
  lastName: 'Tester',
  postalCode: '11118',
};

/** Sauce Demo applies a flat 8% sales tax on the item total. */
export const TAX_RATE = 0.08;

export interface CheckoutValidationCase {
  title: string;
  info: CustomerInfo;
  expectedError: string;
}

/** One required field missing at a time, plus all empty (first error wins). */
export const checkoutValidationCases: CheckoutValidationCase[] = [
  {
    title: 'all fields empty',
    info: { firstName: '', lastName: '', postalCode: '' },
    expectedError: 'Error: First Name is required',
  },
  {
    title: 'first name missing',
    info: { ...validCustomer, firstName: '' },
    expectedError: 'Error: First Name is required',
  },
  {
    title: 'last name missing',
    info: { ...validCustomer, lastName: '' },
    expectedError: 'Error: Last Name is required',
  },
  {
    title: 'postal code missing',
    info: { ...validCustomer, postalCode: '' },
    expectedError: 'Error: Postal Code is required',
  },
];
