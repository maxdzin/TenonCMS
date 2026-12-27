import * as Part from "@ui-sdk/vue/textarea";
import { styled } from "./styled";

export type { TextareaState } from "@ui-sdk/vue/textarea";

export const Textarea: typeof Part.Textarea = /* @__PURE__ */ styled(Part.Textarea, "tn-textarea");
