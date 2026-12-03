export * from "./base";
export * from "./attribute";
export * from "./modifier";

import { AttributeEffectTypeDataModel } from "./attribute";
import { ModifierEffectTypeDataModel } from "./modifier";

export const EFFECT_CONFIG = [
    { type: "attribute", data: AttributeEffectTypeDataModel },
    { type: "modifier", data: ModifierEffectTypeDataModel },
];
