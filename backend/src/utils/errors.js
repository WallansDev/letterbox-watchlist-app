/**
 * Erreurs métier avec codes HTTP associés.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'APP_ERROR') {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const ErrorCodes = {
  INVALID_URL: 'INVALID_URL',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  PRIVATE_PROFILE: 'PRIVATE_PROFILE',
  EMPTY_WATCHLIST: 'EMPTY_WATCHLIST',
  FETCH_FAILED: 'FETCH_FAILED',
};
