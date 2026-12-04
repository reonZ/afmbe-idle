import type { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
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

type EffectAttributeKey = (typeof EFFECT_ATTRIBUTE_KEYS)[number];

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

type ActiveEffectChangeDataAFMBE = Omit<ActiveEffectChangeData, "effect"> & {
    effect?: ActiveEffectAFMBE;
};

type AttributeChangeData = Omit<ActiveEffectChangeDataAFMBE, "key"> & {
    key: EffectAttributeKey;
};

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectOriginData,
    ActiveEffectOriginSchema,
    ActiveEffectTypeSchemaAFMBE,
    AttributeChangeData,
    EffectAttributeKey,
};
