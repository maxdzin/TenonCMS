<script setup lang="ts">
import { computed, reactive, ref, useId } from "vue";
import {
  Button,
  DialogClose,
  DialogTrigger,
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Modal,
} from "tenoncms/admin/ui/vue";
import { useTenon } from "tenoncms/admin/vue";
import { addQuote, RATINGS } from "../utils/quotes.ts";
import { stars } from "../utils/stars.ts";
import { texts } from "../utils/texts.ts";

const tenon = useTenon();
const t = computed(() => texts(tenon.locale));
const form = useId();
const open = ref(false);
const quote = reactive({ text: "", author: "", rating: "" });
const ratingLabel = (rating: string) => (rating ? stars(rating) : t.value("noRating"));

async function save() {
  if (!(await addQuote(quote, tenon))) return;
  open.value = false;
  Object.assign(quote, { text: "", author: "", rating: "" });
}
</script>

<template>
  <Modal v-model:open="open" :title="t('add')" :close-label="t('close')">
    <template #trigger>
      <DialogTrigger class="tn-button">{{ t("add") }}</DialogTrigger>
    </template>
    <form :id="form" class="form" @submit.prevent="save">
      <label
        >{{ t("text") }}
        <textarea v-model="quote.text" class="input" name="text" required></textarea>
      </label>
      <label>{{ t("author") }} <input v-model="quote.author" class="input" name="author" /></label>
      <div class="field">
        {{ t("rating") }}
        <Menu>
          <MenuTrigger class="tn-button" data-variant="outline">{{
            ratingLabel(quote.rating)
          }}</MenuTrigger>
          <MenuContent align="start">
            <MenuRadioGroup v-model:value="quote.rating" :aria-label="t('rating')">
              <MenuRadioItem v-for="n in RATINGS" :key="n" :value="n" close-on-select>
                {{ ratingLabel(n) }}
                <MenuItemIndicator />
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      </div>
    </form>
    <template #footer>
      <DialogClose class="tn-button" data-variant="outline">{{ t("cancel") }}</DialogClose>
      <Button type="submit" :form="form">{{ t("save") }}</Button>
    </template>
  </Modal>
</template>

<style scoped>
/* By class, not by tag: the menu renders inside the form, so `.form div` would reach it too. */
.form,
.field,
.form label {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.form {
  gap: 1rem;
}
.field {
  align-items: flex-start;
}
</style>
