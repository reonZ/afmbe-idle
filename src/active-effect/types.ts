import type { ActiveEffectTypeAFMBE, AttributeActiveEffectType, ModifierActiveEffectType } from ".";

type ActiveEffectTypeId = keyof typeof CONFIG.AFMBE.EFFECT;

type ActiveEffectTypes = {
    attributeBoost: AttributeActiveEffectType;
    rollModifier: ModifierActiveEffectType;
};

type ActiveEffectTypeValue<K extends ActiveEffectTypeId> =
    ActiveEffectTypes[K] extends ActiveEffectTypeAFMBE<infer V> ? V : never;

export type { ActiveEffectTypeId, ActiveEffectTypeValue };
