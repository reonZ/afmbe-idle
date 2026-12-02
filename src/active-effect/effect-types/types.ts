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

type ActiveEffectChangeDataAFMBE<
    TValue extends JSONValue = JSONValue,
    TSystemKey extends `system.${string}` = `system.${string}`,
> = {
    key: TSystemKey;
    phase: "initial" | "final";
    priority?: number;
    type: keyof typeof CONST.ACTIVE_EFFECT_CHANGE_TYPES;
    value: TValue;
};

export type { ActiveEffectChangeDataAFMBE, ActiveEffectTypeField, ActiveEffectTypeFieldConfigs };
