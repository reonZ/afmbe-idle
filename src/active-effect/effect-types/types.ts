import type { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import type { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActiveEffectAFMBE } from "active-effect/document";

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
    effect?: ActiveEffectAFMBE;
    key: TSystemKey;
    phase: "initial" | "final";
    priority?: number;
    type: ActiveEffectChangeType;
    value: TValue;
};

export type { ActiveEffectChangeDataAFMBE, ActiveEffectTypeField, ActiveEffectTypeFieldConfigs };
