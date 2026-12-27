import * as Part from "@ui-sdk/vue/avatar";
import { AVATAR_LOOK, type AvatarLook } from "../look";
import { styled, type StyledPart } from "./styled";

export type {
  AvatarLoadingStatus,
  AvatarLoadingStatusChangeReason,
  AvatarState,
} from "@ui-sdk/vue/avatar";
export type { AvatarLook } from "../look";

export const Avatar: StyledPart<typeof Part.Avatar, AvatarLook> = /* @__PURE__ */ styled<
  AvatarLook,
  typeof Part.Avatar
>(Part.Avatar, "tn-avatar", AVATAR_LOOK);
export const AvatarImage: typeof Part.AvatarImage = /* @__PURE__ */ styled(
  Part.AvatarImage,
  "tn-avatar-image",
);
export const AvatarFallback: typeof Part.AvatarFallback = /* @__PURE__ */ styled(
  Part.AvatarFallback,
  "tn-avatar-fallback",
);
