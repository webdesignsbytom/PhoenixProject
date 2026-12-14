// Events
import { logEvent } from '../utils/events/logEvent.js';
import {
  createContactCreateRequestedEvent,
  createContactCreateSuccessEvent,
  createContactGetAllRequestedEvent,
  createContactGetAllSuccessEvent,
  createContactDeleteRequestedEvent,
  createContactDeleteSuccessEvent,
  createContactDeleteAllRequestedEvent,
  createContactDeleteAllSuccessEvent,
} from '../event/contactUtils.js';
// Domain
import {
  createContactFormInDB,
  findAllContactForms,
  deleteContactFormById,
  deleteAllContactFormsFromDB,
} from '../domain/contact.js';
// Responses
import {
  DOMAINS,
  EVENT_MESSAGES,
  sendDataResponse,
  sendMessageResponse,
} from '../utils/responses/responses.js';
// Errors
import {
  BadRequestEvent,
  NotFoundEvent,
  ServerErrorEvent,
  createGenericErrorEvent,
} from '../event/errorUtils.js';
// Email
import { sendContactEmail } from '../services/email/emailHandler.js';
import { runAfterResponse } from '../utils/background.js';
// Site
import { BusinessName, BusinessUrl } from '../utils/constants/siteConstants.js';
// Rules
import {
  cleanContactForm,
  validateContactForm,
  validationMessage,
  buildContactEmailContext,
  spamReason,
} from '../utils/contactForm.js';

export const createNewContactFormHandler = async (req, res) => {
  try {
    // Spam trap: a bot is told its message went through, but nothing is saved or emailed
    const spam = spamReason(req.body);
    if (spam) {
      console.warn(`[CONTACT] spam blocked: ${spam}`);
      return sendDataResponse(res, 201, { contactForm: null });
    }

    const values = cleanContactForm(req.body);
    const validation = validateContactForm(values);

    // First name, last name, email and message are required; the rest is optional
    if (!validation.isValid) {
      const badRequest = new BadRequestEvent(
        req.user,
        DOMAINS.contact,
        validationMessage(validation)
      );
      logEvent(createGenericErrorEvent(badRequest));
      return sendMessageResponse(res, badRequest.code, badRequest.message);
    }

    logEvent(createContactCreateRequestedEvent({ user: req.user, email: values.email }));

    const created = await createContactFormInDB(values);

    if (!created) {
      const badRequest = new BadRequestEvent(
        req.user,
        DOMAINS.contact,
        EVENT_MESSAGES.createContactFormFail
      );
      logEvent(createGenericErrorEvent(badRequest));
      return sendMessageResponse(res, badRequest.code, badRequest.message);
    }

    logEvent(createContactCreateSuccessEvent({
      user: req.user,
      id: created.id,
      email: created.email,
    }));

    sendDataResponse(res, 201, { contactForm: created });

    // Notify the owner after the response (same recipient, subject and template as the old server, from the CONTACT_ADMIN_EMAIL mailbox)
    runAfterResponse(sendContactEmail(
      process.env.CONTACT_ADMIN_RECIEVER_EMAIL,
      'New Contact Form Recieved', // the old server's spelling
      'contactFormNotification',
      buildContactEmailContext(values, {
        businessName: BusinessName,
        businessUrl: BusinessUrl,
        year: new Date().getFullYear(),
      })
    ).then((emailSent) => {
      if (!emailSent) {
        logEvent(createGenericErrorEvent(
          new ServerErrorEvent(
            req.user,
            DOMAINS.contact,
            EVENT_MESSAGES.contactNotificationEmailFailed
          )
        ));
      }
    }));
  } catch (err) {
    const serverError = new ServerErrorEvent(
      req.user,
      DOMAINS.contact,
      `Create contact form failed ${err.message}`
    );
    logEvent(createGenericErrorEvent(serverError));
    sendMessageResponse(res, serverError.code, serverError.message);
  }
};

export const getAllContactFormsHandler = async (req, res) => {
  try {
    logEvent(createContactGetAllRequestedEvent({ user: req.user }));

    const found = await findAllContactForms();

    if (!found) {
      const notFound = new NotFoundEvent(
        req.user,
        DOMAINS.contact,
        EVENT_MESSAGES.contactFormsNotFound
      );
      logEvent(createGenericErrorEvent(notFound));
      return sendMessageResponse(res, notFound.code, notFound.message);
    }

    logEvent(createContactGetAllSuccessEvent({
      user: req.user,
      count: found.length,
    }));

    return sendDataResponse(res, 200, { contactForms: found });
  } catch (err) {
    const serverError = new ServerErrorEvent(
      req.user,
      DOMAINS.contact,
      `Get all contact forms failed ${err.message}`
    );
    logEvent(createGenericErrorEvent(serverError));
    sendMessageResponse(res, serverError.code, serverError.message);
  }
};

export const deleteContactFormHandler = async (req, res) => {
  const { contactFormId } = req.params;

  try {
    if (!contactFormId) {
      const badRequest = new BadRequestEvent(
        req.user,
        DOMAINS.contact,
        EVENT_MESSAGES.missingUserIdentifier
      );
      logEvent(createGenericErrorEvent(badRequest));
      return sendMessageResponse(res, badRequest.code, badRequest.message);
    }

    logEvent(createContactDeleteRequestedEvent({
      user: req.user,
      id: contactFormId,
    }));

    const deleted = await deleteContactFormById(contactFormId);

    if (!deleted) {
      const badRequest = new BadRequestEvent(
        req.user,
        DOMAINS.contact,
        EVENT_MESSAGES.deleteContactFormFail
      );
      logEvent(createGenericErrorEvent(badRequest));
      return sendMessageResponse(res, badRequest.code, badRequest.message);
    }

    logEvent(createContactDeleteSuccessEvent({
      user: req.user,
      id: contactFormId,
    }));

    return sendDataResponse(res, 200, { message: 'Success: Contact form deleted' });
  } catch (err) {
    // Already gone
    if (err?.code === 'P2025') {
      const notFound = new NotFoundEvent(req.user, DOMAINS.contact, EVENT_MESSAGES.contactFormsNotFound);
      logEvent(createGenericErrorEvent(notFound));
      return sendMessageResponse(res, notFound.code, notFound.message);
    }
    const serverError = new ServerErrorEvent(
      req.user,
      DOMAINS.contact,
      `Delete contact form failed ${err.message}`
    );
    logEvent(createGenericErrorEvent(serverError));
    sendMessageResponse(res, serverError.code, serverError.message);
  }
};

export const deleteAllContactFormsHandler = async (req, res) => {
  try {
    logEvent(createContactDeleteAllRequestedEvent({ user: req.user }));

    const result = await deleteAllContactFormsFromDB();

    if (!result) {
      const badRequest = new BadRequestEvent(
        req.user,
        DOMAINS.contact,
        EVENT_MESSAGES.deleteContactFormFail
      );
      logEvent(createGenericErrorEvent(badRequest));
      return sendMessageResponse(res, badRequest.code, badRequest.message);
    }

    logEvent(createContactDeleteAllSuccessEvent({
      user: req.user,
      count: result.count ?? null,
    }));

    return sendDataResponse(res, 200, { message: 'Success: All contact forms deleted' });
  } catch (err) {
    const serverError = new ServerErrorEvent(
      req.user,
      DOMAINS.contact,
      `Delete all contact forms failed ${err.message}`
    );
    logEvent(createGenericErrorEvent(serverError));
    sendMessageResponse(res, serverError.code, serverError.message);
  }
};
