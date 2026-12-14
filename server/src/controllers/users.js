// Events
import { logEvent } from '../utils/events/logEvent.js';
import {
  createUserGetLoggedInSuccessEvent,
} from '../event/userUtils.js';
// Domain
import { findUserById } from '../domain/users.js';
// Responses
import {
  DOMAINS,
  EVENT_MESSAGES,
  sendDataResponse,
  sendMessageResponse,
} from '../utils/responses/responses.js';
// Errors
import {
  NotFoundEvent,
  ServerErrorEvent,
  createGenericErrorEvent,
} from '../event/errorUtils.js';

// Called by the frontend after login (and on every reload) to find out
// whether there's a live session and what role it has.
export const getLoggedInUserHandler = async (req, res) => {
  const user = req.user;

  if (!user?.id) {
    return sendDataResponse(res, 401, {
      message: 'Not authenticated.',
    });
  }

  try {
    const foundUser = await findUserById(user.id);

    if (!foundUser) {
      const notFound = new NotFoundEvent(
        req.user,
        DOMAINS.users,
        EVENT_MESSAGES.userNotFound
      );
      logEvent(createGenericErrorEvent(notFound));
      return sendMessageResponse(res, notFound.code, notFound.message);
    }

    logEvent(createUserGetLoggedInSuccessEvent({ user: req.user }));

    return sendDataResponse(res, 200, { user: foundUser });
  } catch (err) {
    const serverError = new ServerErrorEvent(
      req.user,
      DOMAINS.users,
      `Get logged in user failed ${err.message}`
    );
    logEvent(createGenericErrorEvent(serverError));
    sendMessageResponse(res, serverError.code, serverError.message);
  }
};
