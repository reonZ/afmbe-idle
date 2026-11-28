import type { ActiveEffectAFMBE, ActiveEffectTypeAFMBE } from ".";

type _ActiveEffectTypes = (typeof ActiveEffectAFMBE)["BUILTIN_TYPES_BY_ID"];

type ActiveEffectTypeId = keyof _ActiveEffectTypes;

type ActiveEffectTypes = {
    [k in ActiveEffectTypeId]: Exclude<_ActiveEffectTypes[k], undefined>;
};

type ActiveEffectTypeValue<K extends ActiveEffectTypeId> =
    ActiveEffectTypes[K] extends ActiveEffectTypeAFMBE<infer V> ? V : never;

export type { ActiveEffectTypeId, ActiveEffectTypeValue };
