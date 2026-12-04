import type { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import type {
    ArrayField,
    DocumentUUIDField,
    ModelPropsFromSchema,
    SchemaField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type {
    ActorUUID,
    ItemUUID,
    TokenDocumentUUID,
} from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type { ActiveEffectAFMBE, EFFECT_ATTRIBUTE_KEYS } from ".";
import { CreatureAttributeType, CreatureModifierAffects } from "actor";

type AttributeChangeKey = (typeof EFFECT_ATTRIBUTE_KEYS)[number];

type SpeedChangeKey = "system.speed.base";

type ModifierChangeKey = "system.modifiers";

type ActiveEffectOriginSchema = {
    actor: DocumentUUIDField<ActorUUID>;
    item: DocumentUUIDField<ItemUUID>;
    token: DocumentUUIDField<TokenDocumentUUID>;
};

type ActiveEffectOriginData = ModelPropsFromSchema<ActiveEffectOriginSchema>;

type EffectChangeSchemaAFMBE = EffectChangeSchema;

type ActiveEffectTypeSchemaAFMBE = {
    changes: ArrayField<SchemaField<EffectChangeSchemaAFMBE>>;
    origin: SchemaField<ActiveEffectOriginSchema>;
};

type ActiveEffectChangeDataAFMBE = Omit<ActiveEffectChangeData, "effect" | "type"> & {
    effect?: ActiveEffectAFMBE;
    type: ActiveEffectChangeType;
};

type AttributeChangeData = Omit<ActiveEffectChangeDataAFMBE, "key"> & {
    key: AttributeChangeKey;
};

type SpeedChangeData = Omit<ActiveEffectChangeDataAFMBE, "key"> & {
    key: SpeedChangeKey;
};

type ModifierChangeData = Omit<ActiveEffectChangeDataAFMBE, "key" | "value"> & {
    key: ModifierChangeKey;
    active?: boolean;
    affects?: CreatureModifierAffects;
    label?: string;
    targets?: {
        attribute?: CreatureAttributeType;
        traits?: string[];
    };
    value: number | string;
};

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectOriginData,
    ActiveEffectOriginSchema,
    ActiveEffectTypeSchemaAFMBE,
    AttributeChangeData,
    ModifierChangeData,
    SpeedChangeData,
};
