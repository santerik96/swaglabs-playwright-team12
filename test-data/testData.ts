export const URLS = {
  inventory: /.*inventory\.html/,
};

export const USERS = {
  standard: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  locked: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
};

export const MESSAGES = {
  lockedOutError: 'Epic sadface: Sorry, this user has been locked out.',
  usernameRequiredError: 'Username is required',
};
