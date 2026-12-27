<script setup lang="ts">
import { computed, inject } from "vue";
import { useI18n } from "vue-i18n";
import { useRelationTargets } from "@/modules/documents/composables/useRelationTargets";
import { openRefKey } from "@/modules/documents/fields";
import type { FieldProps } from "./types";
import FieldFrame from "./FieldFrame.vue";
import ChoiceInput from "./ChoiceInput.vue";
import Icon from "@/shared/components/Icon.vue";
import { Button } from "tenoncms/admin/ui/vue";
import WithTooltip from "@/shared/components/WithTooltip.vue";

const props = defineProps<FieldProps<"relation">>();
const model = defineModel<any>();
const { t } = useI18n();
const { docs, title } = useRelationTargets(props.field.collection);
const options = computed(() => docs.value.map((doc) => ({ value: doc.id, label: title(doc) })));
const openRef = inject(openRefKey, undefined);
const optionLabel = (v: string) => options.value.find((o) => o.value === v)?.label ?? v;
</script>

<template>
  <FieldFrame v-bind="props" v-slot="{ id, required, invalid }">
    <div v-if="field.many" class="flex flex-col gap-2">
      <ChoiceInput
        :id="id"
        v-model="model"
        many
        :options="options"
        :disabled="field.readOnly"
        :invalid="invalid"
      />
      <div v-if="openRef && model?.length" class="flex flex-wrap gap-1">
        <Button
          v-for="v in model"
          :key="v"
          type="button"
          variant="outline"
          size="xs"
          @click="openRef(field.collection, v)"
        >
          {{ optionLabel(v) }}<Icon name="arrow-up-right" />
        </Button>
      </div>
    </div>
    <ChoiceInput
      v-else
      :id="id"
      v-model="model"
      :options="options"
      :required="required"
      :disabled="field.readOnly"
      :invalid="invalid"
    >
      <WithTooltip
        v-if="openRef && model"
        v-slot="{ props: tip }"
        :label="t('common.open')"
        side="top"
      >
        <Button
          v-bind="tip"
          type="button"
          variant="outline"
          size="icon"
          @click="openRef(field.collection, model)"
        >
          <Icon name="arrow-up-right" />
        </Button>
      </WithTooltip>
    </ChoiceInput>
  </FieldFrame>
</template>
