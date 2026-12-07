import type { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type { DataField, SchemaField, StringField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type { CreatureModifierSchema } from "actor";

type ModifierChangeValueSchema = Omit<CreatureModifierSchema, "origin" | "value">;

type ActiveEffectChangeSchema<TValueExtensionSchema extends DataSchema = DataSchema> = Omit<
    EffectChangeSchema,
    "value"
> & {
    value: SchemaField<
        TValueExtensionSchema & {
            value: StringField<string, string, true, false, true>;
        }
    >;
};

type ActiveEffectChangeTemplateFieldConfigs = {
    label?: string | boolean;
    placeholder?: string;
    name?: string;
};

type ActiveEffectChangeTemplateField = {
    configs?: ActiveEffectChangeTemplateFieldConfigs;
    field: DataField;
    value: unknown;
};

export type {
    ActiveEffectChangeSchema,
    ActiveEffectChangeTemplateField,
    ActiveEffectChangeTemplateFieldConfigs,
    ModifierChangeValueSchema,
};
