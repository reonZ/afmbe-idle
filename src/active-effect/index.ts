export * from "./base";
export * from "./attribute";
export * from "./modifier";
export * from "./secondary";
export * from "./speed";

import { AttributeEffectTypeDataModel } from "./attribute";
import { ModifierEffectTypeDataModel } from "./modifier";
import { SecondaryEffectTypeDataModel } from "./secondary";
import { SpeedEffectTypeDataModel } from "./speed";

// we do not override the 'base' active effect
export const EFFECT_CONFIG = [
    { type: "attribute", data: AttributeEffectTypeDataModel },
    { type: "modifier", data: ModifierEffectTypeDataModel },
    { type: "secondary", data: SecondaryEffectTypeDataModel },
    { type: "speed", data: SpeedEffectTypeDataModel },
];
