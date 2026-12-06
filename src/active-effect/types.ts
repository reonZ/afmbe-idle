import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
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
import type { ActiveEffectAFMBE } from ".";

type ActiveEffectType = (typeof ActiveEffectAFMBE)["BUILTIN_EFFECTS"][number]["type"];

type ActiveEffectOriginSchema = {
    actor: DocumentUUIDField<ActorUUID>;
    item: DocumentUUIDField<ItemUUID>;
    token: DocumentUUIDField<TokenDocumentUUID>;
};

type ActiveEffectOriginData = ModelPropsFromSchema<ActiveEffectOriginSchema>;

type ActiveEffectTypeSchemaAFMBE = {
    changes: ArrayField<SchemaField<EffectChangeSchema>>;
    origin: SchemaField<ActiveEffectOriginSchema>;
};

type ActiveEffectChangeDataAFMBE = {
    key?: string;
    effect?: ActiveEffectAFMBE;
    phase: ActiveEffectChangePhase;
    priority: number;
    type: ActiveEffectChangeType;
    value: any;
};

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectOriginData,
    ActiveEffectOriginSchema,
    ActiveEffectTypeSchemaAFMBE,
    ActiveEffectType,
};
