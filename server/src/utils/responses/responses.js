// Status responses
const STATUS_MESSAGES = {
  200: `success`,
  201: `success`,
  400: `fail`,
  401: `fail`,
  403: `fail`,
  404: `fail`,
  409: `fail`,
  413: `fail`,
  429: `fail`,
  500: `error`,
  503: `error`,
};

// AppEvent domain slugs
export const DOMAINS = {
  users: 'users',
  contact: 'contact',
  auth: 'auth',
  system: 'system',
};

export const EVENT_MESSAGES = {
  missingUserIdentifier: `Missing User identifier`,
  malformedData: `Data incorrectly formatted or malformed request`,
  // Auth
  noValidSession: `No valid session found.`,
  sessionUserNotFound: `Session valid but user record not found.`,
  adminActionNoSession: `Admin action attempted without a valid session.`,
  adminRoleRequired: `This action requires an admin or developer role.`,
  // Contacts
  contactFormsNotFound: `Failed to find contact form(s).`,
  createContactFormFail: `Failed to create contact form.`,
  deleteContactFormFail: `Failed to delete contact forms.`,
  contactNotificationEmailFailed: `Failed to send contact form notification email.`,
  // Users
  userNotFound: `Failed to find user(s).`,
};

// Error responses for eventEmitter/errors
export const RESPONSE_MESSAGES = {
  ConflictEvent: `Request conflicts with data on server.`,
  ServerErrorEvent: `Internal Server Error.`,
  NotFoundEvent: `Was not found.`,
  NoPermissionEvent: `You are not authorized to perform this action.`,
  NoValidationEvent: `Unable to verify user.`,
  BadRequestEvent: `Incorrect request syntax or malformed request.`,
};

// Data responses
export function sendDataResponse(res, statusCode, payload) {
  return res.status(statusCode).json({
    status: STATUS_MESSAGES[statusCode],
    data: payload,
  });
}

// Error responses
export function sendMessageResponse(res, statusCode, message) {
  return res.status(statusCode).json({
    status: STATUS_MESSAGES[statusCode],
    message,
  });
}
