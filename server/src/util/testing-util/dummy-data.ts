import { fakerJA as faker } from "@faker-js/faker";

export const getDummyLineUserId = () =>
  `U${faker.string.uuid().replace(/-/g, "")}`;

export const getDummyMembersNumber = () => faker.string.numeric(13);

export const getDummyDate = () => faker.date.anytime();

export const getDummyCustomerCode = () => faker.string.numeric(6);
