import type {
    ActiveEffectChangePhase,
    ActiveEffectChangeType,
} from "@7h3laughingman/foundry-types/common/constants.mjs";
import type {
    ArrayField,
    DocumentUUIDField,
    ModelPropsFromSchema,
    SchemaField,
    SourceFromSchema,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type {
    ActorUUID,
    ItemUUID,
    TokenDocumentUUID,
} from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type {
    ActiveEffectSource,
    EffectChangeSchema,
} from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type { ActorAFMBE } from "actor";
import type { ItemAFMBE } from "item";
import type { TokenDocumentAFMBE } from "misc";
import type { ActiveEffectAFMBE } from ".";

type ActiveEffectType = (typeof ActiveEffectAFMBE)["BUILTIN_EFFECTS"][number]["type"];

type ActiveEffectOriginSchema = {
    actor: DocumentUUIDField<ActorUUID>;
    item: DocumentUUIDField<ItemUUID>;
    token: DocumentUUIDField<TokenDocumentUUID>;
};

type ActiveEffectOriginData = ModelPropsFromSchema<ActiveEffectOriginSchema>;

type CreateActiveEffectOptions = {
    mainEffect?: boolean;
    origin?: {
        actor?: ActorAFMBE | ActorUUID | null;
        item?: ItemAFMBE | ItemUUID | null;
        token?: TokenDocumentAFMBE | TokenDocumentUUID | null;
    };
};

type ActiveEffectTypeSchemaAFMBE = {
    changes: ArrayField<SchemaField<EffectChangeSchema>>;
    origin: SchemaField<ActiveEffectOriginSchema>;
};

type ActiveEffectChangeDataAFMBE<TValue extends any = any> = {
    key?: string;
    effect?: ActiveEffectAFMBE;
    phase: ActiveEffectChangePhase;
    priority: number;
    type: ActiveEffectChangeType;
    value: TValue;
};

type ActiveEffectSourceAFMBE = Omit<ActiveEffectSource, "system"> & {
    system: SourceFromSchema<ActiveEffectTypeSchemaAFMBE>;
};

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectOriginData,
    ActiveEffectOriginSchema,
    ActiveEffectSourceAFMBE,
    ActiveEffectType,
    ActiveEffectTypeSchemaAFMBE,
    CreateActiveEffectOptions,
};
