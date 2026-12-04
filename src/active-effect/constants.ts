import { CREATURE_ATTRIBUTES, CREATURE_SECONDARIES, CreatureAttributeType, CreatureSecondaryType } from "actor";
import * as R from "remeda";

const EFFECT_PRIMARY_KEYS: `system.attributes.${CreatureAttributeType}`[] = R.map(
    CREATURE_ATTRIBUTES,
    (key) => `system.attributes.${key}` as const,
);

const EFFECT_SECONDARY_KEYS: `system.${CreatureSecondaryType}.max`[] = R.map(
    CREATURE_SECONDARIES,
    (key) => `system.${key}.max` as const,
);

const EFFECT_ATTRIBUTE_KEYS = [...EFFECT_PRIMARY_KEYS, ...EFFECT_SECONDARY_KEYS];

export { EFFECT_ATTRIBUTE_KEYS };
