/**
 * Transforms API response to extract data and handle success/error
 * @param {Object} response - The API response
 * @returns {Object} The transformed response data
 */
export const transformResponse = (response) => {
  if (!response) {
    throw new Error('No response received from the server');
  }

  if (response.success) {
    return response.data || null;
  }

  throw new Error(response.message || 'Request failed');
};

/**
 * Handles API errors consistently
 * @param {Object} error - The error response
 * @param {string} defaultMessage - Default error message if none is provided
 * @returns {Object} Formatted error object
 */
export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  // Handle network errors
  if (!error || !error.status) {
    return {
      status: 'NETWORK_ERROR',
      message: 'Unable to connect to the server. Please check your internet connection.',
    };
  }

  // Handle HTTP errors
  const { status, data } = error;

  // Handle 401 Unauthorized (token expired, invalid, etc.)
  if (status === 401) {
    // You might want to handle token refresh or logout here
    return {
      status: 'UNAUTHORIZED',
      message: 'Your session has expired. Please log in again.',
      originalError: error,
    };
  }

  // Handle 403 Forbidden
  if (status === 403) {
    return {
      status: 'FORBIDDEN',
      message: 'You do not have permission to perform this action.',
      originalError: error,
    };
  }

  // Handle 404 Not Found
  if (status === 404) {
    return {
      status: 'NOT_FOUND',
      message: 'The requested resource was not found.',
      originalError: error,
    };
  }

  // Handle 500 Internal Server Error
  if (status >= 500) {
    return {
      status: 'SERVER_ERROR',
      message: 'An unexpected error occurred on the server. Please try again later.',
      originalError: error,
    };
  }

  // Handle validation errors (422 Unprocessable Entity)
  if (status === 422 && data?.errors) {
    return {
      status: 'VALIDATION_ERROR',
      message: 'Validation failed',
      errors: data.errors,
      originalError: error,
    };
  }

  // Handle custom error messages from the API
  if (data?.message) {
    return {
      status: 'API_ERROR',
      message: data.message,
      originalError: error,
    };
  }

  // Fallback for any other errors
  return {
    status: 'UNKNOWN_ERROR',
    message: defaultMessage,
    originalError: error,
  };
};

/**
 * Creates a standardized success response
 * @param {any} data - The data to include in the response
 * @param {string} message - Optional success message
 * @returns {Object} Standardized success response
 */
export const createSuccessResponse = (data, message = 'Operation completed successfully') => ({
  success: true,
  message,
  data,
});

/**
 * Creates a standardized error response
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {any} details - Additional error details
 * @returns {Object} Standardized error response
 */
export const createErrorResponse = (message, code = 'ERROR', details = null) => ({
  success: false,
  error: {
    code,
    message,
    ...(details && { details }),
  },
});
