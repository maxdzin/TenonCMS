<script setup lang="ts">
import { onBeforeUnmount } from "vue";
import { useI18n } from "vue-i18n";
import { linkedDeletion } from "@/shared/linked-deletion";
import { CONTENT } from "@/shared/options";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  Button,
} from "tenoncms/admin/ui/vue";
const { t } = useI18n();
onBeforeUnmount(() => linkedDeletion.value?.finish(false));
</script>
<template>
  <AlertDialog
    :open="!!linkedDeletion"
    @update:open="
      (value) => {
        if (!value) linkedDeletion?.finish(false);
      }
    "
  >
    <AlertDialogBackdrop />
    <AlertDialogContent>
      <div class="tn-alert-dialog-header">
        <AlertDialogTitle>{{ t("richtext.deleteTitle") }}</AlertDialogTitle>
        <AlertDialogDescription>{{ t("richtext.deleteWarning") }}</AlertDialogDescription>
      </div>
      <ul class="max-h-60 space-y-2 overflow-y-auto text-sm">
        <li v-for="(reference, index) in linkedDeletion?.references ?? []" :key="index">
          <RouterLink
            class="underline"
            :to="
              reference.global
                ? `${CONTENT}/globals/${reference.global}`
                : `${CONTENT}/collections/${reference.collection}/${reference.id}`
            "
            @click="linkedDeletion?.finish(false)"
          >
            {{ reference.global ?? `${reference.collection} / ${reference.id}` }}
          </RouterLink>
          <span class="text-muted-foreground">
            · {{ reference.field }} {{ reference.locale }}
            {{ reference.draft ? `(${t("common.drafts")})` : "" }}</span
          >
        </li>
      </ul>
      <div class="tn-alert-dialog-footer">
        <AlertDialogClose class="tn-button" data-variant="outline">{{
          t("common.cancel")
        }}</AlertDialogClose>
        <!-- Not an `AlertDialogClose`: closing cancels. -->
        <Button variant="destructive" @click="linkedDeletion?.finish(true)">{{
          t("richtext.deleteAnyway")
        }}</Button>
      </div>
    </AlertDialogContent>
  </AlertDialog>
</template>
