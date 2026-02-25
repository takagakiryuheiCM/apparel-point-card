import { InputLabel } from "./InputLabel";

export const TermsAgreementField = ({
  readonly,
  isAgreeTerms,
  onChangeAgreeTerms,
}: {
  readonly: boolean;
  isAgreeTerms: boolean;
  onChangeAgreeTerms: (isAgreeTerms: boolean) => void;
}) => {
  return (
    <InputLabel text="利用規約" required={true}>
      {readonly !== true ? (
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="ml-1 size-4 border border-dark"
            checked={isAgreeTerms}
            onChange={(e) => onChangeAgreeTerms(e.target.checked)}
          />
          <span className="text-14ptW3 text-default">
            <a
              href="https://example.com/terms" // TODO: 利用規約のURLを設定
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              利用規約
            </a>
            に同意する
          </span>
        </label>
      ) : (
        <span className="text-14ptW3 text-dark">同意する</span>
      )}
    </InputLabel>
  );
};
