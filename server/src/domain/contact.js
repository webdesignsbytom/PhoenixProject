import { prisma } from '../prisma.js';

// Contact forms

export const createContactFormInDB = (data) =>
  prisma.contactForm.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phoneNumber: data.phoneNumber ?? '',
      location: data.location ?? '',
      businessName: data.businessName ?? '',
      message: data.message,
    },
  });

export const findAllContactForms = () =>
  prisma.contactForm.findMany({
    orderBy: { createdAt: 'desc' },
  });

export const deleteContactFormById = (id) =>
  prisma.contactForm.delete({
    where: { id },
  });

export const deleteAllContactFormsFromDB = () =>
  prisma.contactForm.deleteMany({});
