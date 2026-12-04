import type { DocumentConstructionContext } from "@7h3laughingman/foundry-types/common/_types.mjs";
import type { DatabaseCreateOperation } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type {
    ArrayField,
    ModelPropsFromSchema,
    SchemaField,
    SourceFromSchema,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ItemSchema } from "@7h3laughingman/foundry-types/common/documents/item.mjs";
import type { ActorAFMBE } from "actor";
import type { RequiredHTMLField } from "fields";
import type {
    ArmorAFMBE,
    EffectItemAFMBE,
    EffectItemSource,
    PhysicalItemAFMBE,
    PhysicalSource,
    QualityAFMBE,
    QualitySource,
    SkillAFMBE,
    SkillSource,
    WeaponAFMBE,
} from "item";
import type { ITEM_TYPES, ItemAFMBE } from ".";

type ItemType = (typeof ITEM_TYPES)[number];

type ItemInstances<TParent extends ActorAFMBE | null = ActorAFMBE | null> = {
    armor: ArmorAFMBE<TParent>;
    effect: EffectItemAFMBE<TParent>;
    weapon: WeaponAFMBE<TParent>;
    physical: PhysicalItemAFMBE<TParent>;
    quality: QualityAFMBE<TParent>;
    skill: SkillAFMBE<TParent>;
};

type SubItemDataSchema = Omit<ItemSchema<ItemType>, "effects" | "folder">;

type SubItemDataSource = ModelPropsFromSchema<SubItemDataSchema>;

type ItemDataSchema = {
    description: RequiredHTMLField;
    subItems: ArrayField<SchemaField<SubItemDataSchema>>;
};

type ItemCreateOperation<TParent extends ActorAFMBE | ItemAFMBE | null> = DatabaseCreateOperation<
    TParent extends ItemAFMBE ? null : TParent | null
>;

type SubItem<TParent extends ItemAFMBE, TSubItem extends ItemType> = ItemInstances<TParent["actor"]>[TSubItem];

type ItemDataSource = SourceFromSchema<ItemDataSchema>;

type ItemSourceAFMBE = EffectItemSource | PhysicalSource | QualitySource | SkillSource;

interface ItemConstructionContext<TParent extends ActorAFMBE | null> extends DocumentConstructionContext<TParent> {
    parentItem?: ItemAFMBE<TParent>;
}

export type {
    ItemConstructionContext,
    ItemCreateOperation,
    ItemDataSchema,
    ItemDataSource,
    ItemInstances,
    ItemSourceAFMBE,
    ItemType,
    SubItem,
    SubItemDataSchema,
    SubItemDataSource,
};
