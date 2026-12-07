import type {
    ActorUUID,
    ItemSource,
    ItemUUID,
    TokenDocumentUUID,
} from "@7h3laughingman/foundry-types/client/documents/_module.mjs";
import type {
    DocumentUUIDField,
    ModelPropsFromSchema,
    SchemaField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActorAFMBE } from "actor";
import type { PositiveIntergerValueField } from "fields";
import type { EffectItemDataModel, ItemAFMBE, ItemDataSchema } from "item";
import { TokenDocumentAFMBE } from "misc";

type EffectItemOriginSchema = {
    actor: DocumentUUIDField<ActorUUID>;
    item: DocumentUUIDField<ItemUUID>;
    token: DocumentUUIDField<TokenDocumentUUID>;
};

type EffectItemOriginSource = ModelPropsFromSchema<EffectItemOriginSchema>;

type EffectItemOrigin = {
    actor: ActorAFMBE | null;
    item: ItemAFMBE | null;
    token: TokenDocumentAFMBE | null;
};

type EffectItemDataSchema = ItemDataSchema & {
    level: PositiveIntergerValueField;
    origin: SchemaField<EffectItemOriginSchema>;
};

type EffectItemDataSource = ModelPropsFromSchema<EffectItemDataSchema>;

declare class EffectItemAFMBE<TParent extends ActorAFMBE | null = ActorAFMBE | null> extends ItemAFMBE<TParent> {
    readonly _source: EffectItemSource;
    system: EffectItemDataModel;
}

type EffectItemSource = ItemSource<"effect", EffectItemDataSource>;

export type {
    EffectItemAFMBE,
    EffectItemDataSchema,
    EffectItemDataSource,
    EffectItemOrigin,
    EffectItemOriginSource,
    EffectItemSource,
};
