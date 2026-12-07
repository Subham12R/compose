"use client";

import {
  Field,
  FieldControl,
  FieldDescription as FieldDescriptionPart,
  FieldError as FieldErrorPart,
  FieldGroup as FieldGroupPart,
  FieldLabel as FieldLabelPart,
  FieldLegend as FieldLegendPart,
  FieldSet as FieldSetPart,
} from "@ui-sdk/react/field";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Field: wires a control to its label, description and error, and
 * marks every part with data-invalid / data-valid so they can react together.
 */

const FieldLabel = styledPart(
  FieldLabelPart,
  "text-xs font-medium text-zinc-900 data-disabled:opacity-50 data-invalid:text-rose-600 dark:text-zinc-100 dark:data-invalid:text-rose-400",
  "FieldLabel"
);
const FieldDescription = styledPart(FieldDescriptionPart, "text-[10.5px] text-zinc-500 dark:text-zinc-400", "FieldDescription");
const FieldError = styledPart(
  FieldErrorPart,
  "flex items-center gap-1.5 text-[10.5px] text-rose-600 before:h-1.5 before:w-1.5 before:rounded-full before:bg-rose-500 dark:text-rose-400",
  "FieldError"
);
const FieldGroup = styledPart(FieldGroupPart, "flex flex-col gap-3", "FieldGroup");
const FieldSet = styledPart(FieldSetPart, "m-0 flex min-w-0 flex-col gap-3 border-0 p-0", "FieldSet");
const FieldLegend = styledPart(FieldLegendPart, "mb-1 p-0 text-xs font-semibold text-zinc-950 dark:text-zinc-50", "FieldLegend");

export { Field, FieldControl, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet };
