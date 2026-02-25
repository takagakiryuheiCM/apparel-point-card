import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { GenderSelectField } from "../../components/GenderSelectField";
import { useUpdateMemberMutation } from "./hooks/useUpdateMemberMutation";
import { MemberEditSchema } from "./schema";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { InputErrorLabel } from "@/components/InputErrorLabel";
import { Layout } from "@/components/Layout";
import { PrefSelectField } from "@/components/PrefSelectField";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { useGtm } from "@/hooks/useGtm";
import { useLogger } from "@/hooks/useLogger";
import { useMemberQuery } from "@/hooks/useMemberQuery";
import { routePaths } from "@/routes";
import { errorAction, ViewableError } from "@/utils/errors";
import { buildAppTitle } from "@/utils/string";

export const MemberEditPage = () => {
  const [isConfirmation, setIsConfirmation] = useState(false);
  const { trigger } = useUpdateMemberMutation();
  const navigate = useNavigate();
  const { sendErrorEvent } = useGtm();
  const [apiError, setApiError] = useState<string | undefined>(undefined);

  const { data: member } = useMemberQuery();
  if (member == null || member.status !== "OFFICIAL") {
    throw new ViewableError("本会員でないため、会員情報の編集ができません", {
      messageDescription: "",
      code: "NOT_OFFICIAL_MEMBER_EDIT",
      errorActions: [errorAction.backToTopPage],
    });
  }
  const { logger } = useLogger();

  const birthDate = new Date(member.birthDate);
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    trigger: triggerValidate,
    setValue,
  } = useForm<MemberEditSchema>({
    resolver: zodResolver(MemberEditSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      mailAddress: member.email,
      familyName: member.familyName,
      givenName: member.givenName,
      familyNameKana: member.familyNameKana,
      givenNameKana: member.givenNameKana,
      postalCode: member.postalCode,
      pref: member.pref,
      city: member.city,
      address: member.address,
      phoneNumber: member.phoneNumber,
      birthDateYear: birthDate.getFullYear().toString(),
      birthDateMonth: (birthDate.getMonth() + 1).toString(),
      birthDateDay: birthDate.getDate().toString(),
      gender: member.gender,
    },
  });

  const scrollTop = () => {
    // HACK: 本来は`window.scrollTo({ top: 0, behavior: "smooth" })`でスムースにスクロールさせる方がユーザー体験が良いが、特定の場合でsafariで動作しない
    // LINK: https://github.com/classmethod-internal/mach-membership-card-template/pull/383
    window.scrollTo(0, 0);
  };

  const onSubmit: SubmitHandler<MemberEditSchema> = async (
    data: MemberEditSchema,
  ) => {
    if (!isConfirmation) {
      setIsConfirmation(true);
      scrollTop();
      return;
    }

    setApiError(undefined);

    try {
      await trigger({
        mailAddress: data.mailAddress,
        familyName: data.familyName,
        givenName: data.givenName,
        familyNameKana: data.familyNameKana,
        givenNameKana: data.givenNameKana,
        postalCode: data.postalCode,
        pref: data.pref,
        city: data.city,
        address: data.address,
        phoneNumber: data.phoneNumber,
        birthDate: `${data.birthDateYear}-${data.birthDateMonth.padStart(2, "0")}-${data.birthDateDay.padStart(2, "0")}`,
        gender: data.gender,
      });
    } catch (error) {
      // NOTE: ここではエラーレスポンスを想定しておらず、また、仮にエラーレスポンスが返却されてもユーザーに次の行動を促せないので
      // エラー内容ごとに細かくハンドリングせず、統一的なエラーを表示している
      sendErrorEvent("UpdateMemberError");
      setApiError("不明なエラーが発生しました");
      logger.error({ message: "会員情報の更新に失敗しました", error });
      scrollTop();
      return;
    }

    navigate(routePaths.memberEditComplete);
  };

  const handleHyphenRemoval =
    (fieldName: "postalCode" | "phoneNumber") =>
    (e: React.FocusEvent<HTMLInputElement>) => {
      const value = e.target.value.replace(/-/g, "");
      setValue(fieldName, value, { shouldValidate: true });
    };

  return (
    <>
      <Helmet>
        <title>{buildAppTitle("会員情報の編集")}</title>
      </Helmet>
      <Layout>
        {apiError != null && <Alert message={apiError} />}
        <form
          className="flex flex-col gap-6 px-4 pb-5 pt-8"
          onSubmit={handleSubmit(onSubmit)}
        >
          {isConfirmation && (
            <p className="text-14ptW6">以下の内容で登録します</p>
          )}
          <TextField
            type="email"
            label="メールアドレス"
            placeholder="mach@example.com"
            {...register("mailAddress")}
            error={errors.mailAddress}
            readOnly={isConfirmation}
            maxLength={254}
            required
          />
          <div className="grid grid-cols-2 items-end gap-2">
            <TextField
              label="姓"
              required
              placeholder="山田"
              {...register("familyName")}
              error={errors.familyName}
              readOnly={isConfirmation}
              maxLength={20}
            />
            <TextField
              label="名"
              required
              placeholder="太郎"
              {...register("givenName")}
              error={errors.givenName}
              readOnly={isConfirmation}
              maxLength={20}
            />
          </div>
          <div className="grid grid-cols-2 items-end gap-2">
            <TextField
              label="姓(カナ)"
              required
              placeholder="ヤマダ"
              {...register("familyNameKana")}
              error={errors.familyNameKana}
              readOnly={isConfirmation}
              maxLength={20}
            />
            <TextField
              label="名(カナ)"
              required
              placeholder="タロウ"
              {...register("givenNameKana")}
              error={errors.givenNameKana}
              readOnly={isConfirmation}
              maxLength={20}
            />
          </div>
          <TextField
            label="郵便番号"
            required
            helperText="ハイフン無し"
            placeholder="1234567"
            {...register("postalCode", {
              onBlur: handleHyphenRemoval("postalCode"),
            })}
            error={errors.postalCode}
            readOnly={isConfirmation}
            inputMode="numeric"
          />
          <PrefSelectField
            required
            {...register("pref")}
            readOnly={isConfirmation}
            error={errors.pref}
          />
          <TextField
            label="市区町村"
            required
            placeholder="港区"
            {...register("city")}
            error={errors.city}
            readOnly={isConfirmation}
            maxLength={20}
          />
          <TextAreaField
            label="住所"
            required
            className="min-h-[72px]" // NOTE: ほとんどの場合住所は2行で収まるはずなので2行分の高さを持たせている
            helperText="番地、アパート、マンション名、階数などを含めてください"
            placeholder="2番25号〇〇マンション101号室"
            {...register("address")}
            error={errors.address}
            readOnly={isConfirmation}
            maxLength={60}
          />
          <TextField
            label="電話番号"
            required
            helperText="半角数字ハイフン無し"
            placeholder="0123456789"
            {...register("phoneNumber", {
              onBlur: handleHyphenRemoval("phoneNumber"),
            })}
            error={errors.phoneNumber}
            readOnly={isConfirmation}
            maxLength={11}
            type="tel"
            inputMode="numeric" // NOTE: 数字のみ入力可能にするため
          />
          <fieldset className="grid grid-cols-3 items-end gap-2">
            <TextField
              label="生年月日"
              placeholder="1990"
              {...register("birthDateYear", {
                onBlur: () => triggerValidate(["birthDateYear", "birthDate"]),
                onChange: () => triggerValidate(["birthDateYear", "birthDate"]),
              })}
              error={errors.birthDateYear}
              readOnly={isConfirmation}
              maxLength={4}
              required
              aria-label="生年月日の年"
              inputMode="numeric"
            />
            <TextField
              placeholder="12"
              {...register("birthDateMonth", {
                onBlur: () => triggerValidate(["birthDateMonth", "birthDate"]),
                onChange: () =>
                  triggerValidate(["birthDateMonth", "birthDate"]),
              })}
              error={errors.birthDateMonth}
              readOnly={isConfirmation}
              maxLength={2}
              aria-label="生年月日の月"
              inputMode="numeric"
            />
            <TextField
              placeholder="11"
              {...register("birthDateDay", {
                onBlur: () => triggerValidate(["birthDateDay", "birthDate"]),
                onChange: () => triggerValidate(["birthDateDay", "birthDate"]),
              })}
              error={errors.birthDateDay}
              readOnly={isConfirmation}
              maxLength={2}
              aria-label="生年月日の日"
              inputMode="numeric"
            />
            {errors.birthDate != null && (
              <InputErrorLabel message={errors.birthDate.message} />
            )}
          </fieldset>
          <GenderSelectField
            {...register("gender")}
            error={errors.gender}
            readOnly={isConfirmation}
            required
          />
          {isConfirmation !== true ? (
            <Button property="primary" variant="contained" type="submit">
              編集内容を確認する
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Button
                property="primary"
                variant="outlined"
                type="submit"
                disabled={!isValid}
                onClick={() => setIsConfirmation(false)}
              >
                内容を修正する
              </Button>
              <Button
                property="primary"
                variant="contained"
                type="submit"
                disabled={!isValid}
              >
                登録する
              </Button>
            </div>
          )}
        </form>
      </Layout>
    </>
  );
};
