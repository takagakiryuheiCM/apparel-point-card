import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  useForm,
  type SubmitHandler,
  type UseFormSetValue,
} from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { GenderSelectField } from "../../components/GenderSelectField";
import {
  LineAccountCenterButton,
  type AccountCenterProfile,
} from "./LineAccountCenterButton";
import {
  AlreadyOfficialMemberError,
  MeNotFoundError,
  useOfficialMemberMutation,
} from "./hooks/useOfficialMemberMutation";
import { MemberRegistrationSchema } from "./schema";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { InputErrorLabel } from "@/components/InputErrorLabel";
import { InputLabel } from "@/components/InputLabel";
import { Layout } from "@/components/Layout";
import { PrefSelectField } from "@/components/PrefSelectField";
import { TermsAgreementField } from "@/components/TermsAgreementField";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { useGtm } from "@/hooks/useGtm";
import { useMemberQuery } from "@/hooks/useMemberQuery";
import { routePaths } from "@/routes";
import { buildAppTitle } from "@/utils/string";

type LocationState = {
  isConfirmation?: boolean;
};

export const MemberRegistrationPage = () => {
  const location = useLocation();
  const locationState = location.state as LocationState | undefined;
  const [isConfirmation, setIsConfirmation] = useState(
    locationState?.isConfirmation === true,
  );

  const [isAgreeTerms, setIsAgreeTerms] = useState<boolean>(false);

  const { trigger } = useOfficialMemberMutation();
  const { mutate: mutateMember } = useMemberQuery({ suspense: false });
  const navigate = useNavigate();
  const { sendErrorEvent, sendAccountConversionEvent, setUserId } = useGtm();
  const [apiError, setApiError] = useState<string | undefined>(undefined);
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    trigger: triggerValidate,
    setValue,
  } = useForm<MemberRegistrationSchema>({
    resolver: zodResolver(MemberRegistrationSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const scrollTop = () => {
    // HACK: 本来は`window.scrollTo({ top: 0, behavior: "smooth" })`でスムースにスクロールさせる方がユーザー体験が良いが、特定の場合でsafariで動作しない
    // LINK: https://github.com/classmethod-internal/mach-membership-card-template/pull/383
    window.scrollTo(0, 0);
  };

  const transitionToConfirmation = () => {
    setIsConfirmation(true);
    // GAに送信する画面名を変更するために仮想の画面遷移を行いURLを書き換えてる
    navigate(routePaths.memberRegistrationConfirmation, {
      state: {
        isConfirmation: true,
      },
    });
  };

  const backToRegistration = () => {
    setIsConfirmation(false);
    setApiError(undefined);
    navigate(routePaths.memberRegistration, {
      state: {
        isConfirmation: false,
      },
    });
  };

  const onSubmit: SubmitHandler<MemberRegistrationSchema> = async (
    data: MemberRegistrationSchema,
  ) => {
    if (!isConfirmation) {
      transitionToConfirmation();
      scrollTop();
      return;
    }

    setApiError(undefined);

    try {
      await trigger({
        mailAddress: data.mailAddress,
        password: data.password,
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

      // 会員情報を再取得してGTMのuserIdを更新
      const updatedMember = await mutateMember();
      if (
        updatedMember?.membersNumber != null &&
        updatedMember.membersNumber !== ""
      ) {
        setUserId(updatedMember.membersNumber);
      }

      sendAccountConversionEvent();
    } catch (error) {
      if (error instanceof MeNotFoundError) {
        sendErrorEvent("MeNotFoundError");
        setApiError("会員情報が存在しません");
        scrollTop();
        return;
      }

      if (error instanceof AlreadyOfficialMemberError) {
        sendErrorEvent("AlreadyOfficialMemberError");
        setApiError("すでに本会員であるため、本会員登録処理ができません");
        scrollTop();
        return;
      }

      throw error;
    }

    navigate("/member/definitive-registration/complete", { replace: true });
  };

  const handleHyphenRemoval =
    (fieldName: "postalCode" | "phoneNumber") =>
    (
      e:
        | React.FocusEvent<HTMLInputElement>
        | React.ChangeEvent<HTMLInputElement>,
    ) => {
      const value = e.target.value.replace(/-/g, "");
      setValue(fieldName, value, { shouldValidate: true });
    };
  const handlePhoneNumberZeroPrepend = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = e.target.value;
    // `8012345678`というような場合のみ0を付与する
    const isLackZero = value.length === 10 && !value.startsWith("0");
    if (isLackZero) {
      setValue("phoneNumber", "0" + value, { shouldValidate: true });
    }
  };
  return (
    <>
      <Helmet>
        <title>{buildAppTitle("新規会員の登録")}</title>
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
          {!isConfirmation && (
            <LineAccountCenterButton
              onFetchProfile={(profile) =>
                setValueByAccountCenterProfile(setValue, profile)
              }
            />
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
            autoComplete="email"
          />
          <TextField
            type="password"
            label="パスワード"
            helperText="半角英数8文字以上"
            {...register("password")}
            error={errors.password}
            readOnly={isConfirmation}
            required
            maxLength={50}
            minLength={8} // パスワードジェネレータ向け
            autoComplete="new-password"
          />
          <div className="grid grid-cols-2 items-end gap-2">
            <TextField
              label="姓"
              required
              placeholder="山田"
              {...register("familyName")}
              error={errors.familyName}
              readOnly={isConfirmation}
              autoComplete="family-name"
              maxLength={20}
            />
            <TextField
              label="名"
              required
              placeholder="太郎"
              {...register("givenName")}
              error={errors.givenName}
              readOnly={isConfirmation}
              autoComplete="given-name"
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
              // 自動補完の例外処理（自動補完の場合はonBlurが走らないため）
              // 8文字以上入力された場合はハイフンが含まれている可能性がある
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                if (e.target.value.length >= 8) {
                  handleHyphenRemoval("postalCode")(e);
                }
              },
            })}
            error={errors.postalCode}
            readOnly={isConfirmation}
            // 自動補完時にハイフンあり8桁の値が入力される可能性があるため、maxLengthを設定しない
            autoComplete="postal-code"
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
            // 意図的にautocompleteを指定しない（間違った値が入る可能性が高いため）
          />
          <TextAreaField
            label="住所"
            required
            helperText="番地、アパート、マンション名、階数などを含めてください"
            placeholder="2番25号〇〇マンション101号室"
            className="min-h-[72px]" // NOTE: ほとんどの場合住所は2行で収まるはずなので2行分の高さを持たせている
            {...register("address")}
            error={errors.address}
            readOnly={isConfirmation}
            maxLength={60}
            // 意図的にautocompleteを指定しない（間違った値が入る可能性が高いため）
          />

          <TextField
            label="電話番号"
            required
            helperText="半角数字ハイフン無し"
            placeholder="0123456789"
            {...register("phoneNumber", {
              onBlur: handleHyphenRemoval("phoneNumber"),
              // 自動補完時、先頭の0が抜けて入力される場合があるため、0を先頭に追加する
              onChange: handlePhoneNumberZeroPrepend,
            })}
            error={errors.phoneNumber}
            readOnly={isConfirmation}
            maxLength={11}
            autoComplete="tel-national"
            type="tel"
            inputMode="numeric" // NOTE: 数字のみ入力可能にするため
          />
          <fieldset>
            <InputLabel text="生年月日" required />
            {errors.birthDate != null && (
              <InputErrorLabel message={errors.birthDate.message} />
            )}
            <div className="grid grid-cols-3 items-end gap-2">
              <TextField
                placeholder="1990"
                {...register("birthDateYear", {
                  onBlur: () => triggerValidate(["birthDateYear", "birthDate"]),
                  onChange: () =>
                    triggerValidate(["birthDateYear", "birthDate"]),
                })}
                readOnly={isConfirmation}
                maxLength={4}
                aria-label="生年月日の年"
                autoComplete="bday-year"
                required
                inputMode="numeric"
              />
              <TextField
                placeholder="12"
                {...register("birthDateMonth", {
                  onBlur: () =>
                    triggerValidate(["birthDateMonth", "birthDate"]),
                  onChange: () =>
                    triggerValidate(["birthDateMonth", "birthDate"]),
                })}
                readOnly={isConfirmation}
                maxLength={2}
                aria-label="生年月日の月"
                autoComplete="bday-month"
                required
                inputMode="numeric"
              />
              <TextField
                placeholder="11"
                {...register("birthDateDay", {
                  onBlur: () => triggerValidate(["birthDateDay", "birthDate"]),
                  onChange: () =>
                    triggerValidate(["birthDateDay", "birthDate"]),
                })}
                readOnly={isConfirmation}
                maxLength={2}
                aria-label="生年月日の日"
                autoComplete="bday-day"
                required
                inputMode="numeric"
              />
            </div>
          </fieldset>
          <GenderSelectField
            {...register("gender")}
            error={errors.gender}
            readOnly={isConfirmation}
            required
          />

          <TermsAgreementField
            readonly={isConfirmation}
            isAgreeTerms={isAgreeTerms}
            onChangeAgreeTerms={setIsAgreeTerms}
          />

          {isConfirmation !== true ? (
            <Button
              property="primary"
              variant="contained"
              type="submit"
              disabled={!isAgreeTerms}
            >
              登録内容を確認する
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Button
                property="primary"
                variant="outlined"
                type="button"
                disabled={!isValid}
                onClick={backToRegistration}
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

/** アカウントセンターから取得したプロフィールを元に値を設定する */
const setValueByAccountCenterProfile = (
  setValue: UseFormSetValue<MemberRegistrationSchema>,
  profile: AccountCenterProfile,
) => {
  const options = {
    shouldDirty: true,
    shouldTouch: true,
    shouldValidate: true,
  };
  if (profile.email != null) {
    setValue("mailAddress", profile.email, options);
  }
  if (profile["family-name"] != null) {
    setValue("familyName", profile["family-name"], options);
  }
  if (profile["given-name"] != null) {
    setValue("givenName", profile["given-name"], options);
  }
  if (profile["family-name-kana"] != null) {
    setValue("familyNameKana", profile["family-name-kana"], options);
  }
  if (profile["given-name-kana"] != null) {
    setValue("givenNameKana", profile["given-name-kana"], options);
  }
  if (profile["postal-code"] != null) {
    setValue("postalCode", profile["postal-code"], options);
  }
  if (profile["address-level1"] != null) {
    setValue("pref", profile["address-level1"], options);
  }
  if (profile["address-level2"] != null) {
    setValue("city", profile["address-level2"], options);
  }
  const address =
    (profile["address-level3"] ?? "") + (profile["address-level4"] ?? "");
  if (address !== "") {
    setValue("address", address, options);
  }
  if (profile.tel != null) {
    setValue("phoneNumber", profile.tel, options);
  }
  if (profile["bday-year"] != null) {
    setValue("birthDateYear", String(profile["bday-year"]), options);
  }
  if (profile["bday-month"] != null) {
    setValue("birthDateMonth", String(profile["bday-month"]), options);
  }
  if (profile["bday-day"] != null) {
    setValue("birthDateDay", String(profile["bday-day"]), options);
  }
  if (profile.gender != null) {
    setValue("gender", profile.gender, options);
  }
};
