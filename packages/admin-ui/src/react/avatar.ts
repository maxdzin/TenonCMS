import * as Part from "@ui-sdk/react/avatar";
import type { ComponentProps } from "react";
import { AVATAR_LOOK, type AvatarLook } from "../look";
import { styled, type StyledPart } from "./styled";

export type {
  AvatarLoadingStatus,
  AvatarLoadingStatusChangeReason,
  AvatarState,
} from "@ui-sdk/react/avatar";
export type { AvatarLook } from "../look";

type AvatarPartProps = ComponentProps<typeof Part.Avatar>;
export type AvatarProps = AvatarPartProps & AvatarLook;
export const Avatar: StyledPart<AvatarProps> = /* @__PURE__ */ styled<AvatarPartProps, AvatarLook>(
  Part.Avatar,
  "tn-avatar",
  AVATAR_LOOK,
);
export const AvatarImage: typeof Part.AvatarImage = /* @__PURE__ */ styled(
  Part.AvatarImage,
  "tn-avatar-image",
);
export const AvatarFallback: typeof Part.AvatarFallback = /* @__PURE__ */ styled(
  Part.AvatarFallback,
  "tn-avatar-fallback",
);
