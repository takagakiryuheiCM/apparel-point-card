import { Route, Routes } from "react-router-dom";
import { NotFoundErrorPage } from "@/features/error";
import { MemberEditPage, MemberEditCompletePage } from "@/features/member-edit";
import { MemberIntegrationPage } from "@/features/member-integration";
import {
  MemberRegistrationPage,
  MemberRegistrationCompletePage,
} from "@/features/member-registration";
import { TopPage } from "@/features/top";

export const routePaths = {
  home: "/",
  memberIntegrate: "/member/integrate",
  memberRegistration: "/member/definitive-registration",
  memberRegistrationConfirmation: "/member/definitive-registration/confirm",
  memberRegistrationComplete: "/member/definitive-registration/complete",
  memberEdit: "/member/edit",
  memberEditComplete: "/member/edit/complete",
} as const;

export const Router = () => (
  <Routes>
    <Route path={routePaths.home} element={<TopPage />} />
    <Route
      path={routePaths.memberIntegrate}
      element={<MemberIntegrationPage />}
    />
    <Route
      path={routePaths.memberRegistration}
      element={<MemberRegistrationPage />}
    />
    <Route
      path={routePaths.memberRegistrationConfirmation}
      element={<MemberRegistrationPage />}
    />
    <Route
      path={routePaths.memberRegistrationComplete}
      element={<MemberRegistrationCompletePage />}
    />
    <Route path={routePaths.memberEdit} element={<MemberEditPage />} />
    <Route
      path={routePaths.memberEditComplete}
      element={<MemberEditCompletePage />}
    />
    <Route path="*" element={<NotFoundErrorPage />} />
  </Routes>
);
