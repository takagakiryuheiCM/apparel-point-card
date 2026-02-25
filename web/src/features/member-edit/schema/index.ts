import { z } from "zod";
import {
  MemberRegistrationSchemaRaw,
  isValidBirthDate,
} from "@/features/member-registration";

export const MemberEditSchema = MemberRegistrationSchemaRaw.pick({
  mailAddress: true,
  familyName: true,
  givenName: true,
  familyNameKana: true,
  givenNameKana: true,
  postalCode: true,
  pref: true,
  city: true,
  address: true,
  phoneNumber: true,
  birthDate: true,
  birthDateYear: true,
  birthDateMonth: true,
  birthDateDay: true,
  gender: true,
}).refine((data) => isValidBirthDate(data), {
  message: "西暦は4桁、月は1〜12、日は1〜31で正しい内容をご入力ください",
  path: ["birthDate"],
});
export type MemberEditSchema = z.infer<typeof MemberEditSchema>;
