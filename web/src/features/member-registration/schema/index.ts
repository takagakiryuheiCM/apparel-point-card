import { z } from "zod";
import { PREF_VALUE_LIST } from "@/utils/pref";

export const MemberRegistrationSchemaRaw = z.object({
  mailAddress: z
    .string()
    .email({ message: "メールアドレスの形式で入力してください" }),
  password: z
    .string({ required_error: "パスワードは必須です" })
    .min(8, { message: "8文字以上で入力してください" })
    .max(50, { message: "50文字以内で入力してください" }),
  familyName: z
    .string({ required_error: "姓は必須です" })
    .min(1, { message: "1文字以上で入力してください" })
    .max(20, { message: "20文字以内で入力してください" }),
  givenName: z
    .string({ required_error: "名は必須です" })
    .min(1, { message: "1文字以上で入力してください" })
    .max(20, { message: "20文字以内で入力してください" }),
  familyNameKana: z
    .string({ required_error: "姓(カナ)は必須です" })
    .min(1, { message: "1文字以上で入力してください" })
    .max(20, { message: "20文字以内で入力してください" }),
  givenNameKana: z
    .string({ required_error: "名(カナ)は必須です" })
    .min(1, { message: "1文字以上で入力してください" })
    .max(20, { message: "20文字以内で入力してください" }),
  postalCode: z.string().regex(/^\d{7}$/, {
    message: "7桁の半角数字を入力してください",
  }),
  pref: z.string().refine((val) => PREF_VALUE_LIST.includes(val), {
    message: "都道府県を選択してください",
  }),
  city: z
    .string({ required_error: "市区町村は必須です" })
    .min(1, { message: "1文字以上で入力してください" })
    .max(20, { message: "20文字以内で入力してください" }),
  address: z
    .string({ required_error: "住所は必須です" })
    .min(1, { message: "1文字以上で入力してください" })
    .max(60, { message: "60文字以内で入力してください" }),
  phoneNumber: z.string().regex(/^\d{10,11}$/, {
    message: "10桁または11桁の半角数字を入力してください",
  }),
  birthDate: z.string().optional().or(z.literal("")),
  birthDateYear: z
    .string()
    .regex(/^\d*$/, { message: "半角数字のみを入力してください" })
    .min(4, { message: "4桁で入力してください" }),
  birthDateMonth: z
    .string()
    .regex(/^(0?[1-9]|1[0-2])$/, { message: "1-12を入力してください" }),
  birthDateDay: z
    .string()
    .regex(/^(0?[1-9]|[12]\d|3[01])$/, { message: "1-31を入力してください" }),
  gender: z.enum(["MALE", "FEMALE", "NOT_SET"], {
    message: "性別を選択してください",
  }),
});

export const MemberRegistrationSchema = MemberRegistrationSchemaRaw.refine(
  (data) => isValidBirthDate(data),
  {
    message: "西暦は4桁、月は1〜12、日は1〜31で正しい内容をご入力ください",
    path: ["birthDate"],
  },
);

export type MemberRegistrationSchema = z.infer<typeof MemberRegistrationSchema>;

/** 生年月日が適切な値であるかどうかチェックする */
export const isValidBirthDate = (data: {
  birthDateYear: string;
  birthDateMonth: string;
  birthDateDay: string;
}): boolean => {
  const { birthDateYear, birthDateMonth, birthDateDay } = data;
  const birthDateYearNumber = parseInt(birthDateYear, 10);
  const birthDateMonthNumber = parseInt(birthDateMonth, 10);
  const birthDateDayNumber = parseInt(birthDateDay, 10);

  const date = new Date(
    birthDateYearNumber,
    birthDateMonthNumber - 1,
    birthDateDayNumber,
  );

  if (date >= new Date()) {
    return false;
  }

  return (
    date.getFullYear() === birthDateYearNumber &&
    date.getMonth() === birthDateMonthNumber - 1 &&
    date.getDate() === birthDateDayNumber
  );
};
