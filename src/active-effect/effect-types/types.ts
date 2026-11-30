import type { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";

type ActiveEffectTypeField = {
    configs?: ActiveEffectTypeFieldConfigs;
    field: DataField;
    value: unknown;
};

type ActiveEffectTypeFieldConfigs = {
    label?: string | boolean;
    placeholder?: string;
};

export type { ActiveEffectTypeField, ActiveEffectTypeFieldConfigs };
