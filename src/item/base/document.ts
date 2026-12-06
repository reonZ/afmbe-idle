import {
    DatabaseCreateOperation,
    DatabaseDeleteOperation,
    DatabaseUpdateOperation,
    DataSchema,
    EmbeddedCollection,
} from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ImageFilePath } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ActiveEffectAFMBE, ActiveEffectSourceAFMBE } from "active-effect";
import { ActorAFMBE } from "actor";
import { ITEM_PHYSICAL_TYPES } from "item";
import * as R from "remeda";
import { localize } from "utils";
import {
    ITEM_TYPES,
    ItemConstructionContext,
    ItemDataModel,
    ItemDataSchema,
    ItemInstances,
    ItemSourceAFMBE,
    ItemType,
    SubItemDataSource,
    SubItems,
} from ".";
import { id } from "../../../system.json";
import Document = foundry.abstract.Document;
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";

class ItemAFMBE<TParent extends ActorAFMBE | null = ActorAFMBE | null> extends Item<TParent> {
    declare parentItem: ItemAFMBE<TParent> | null;
    declare subItems: SubItems<ItemAFMBE<TParent>>;

    static DEFAULT_ICONS: Record<ItemType | "drawback", ImageFilePath> = R.fromKeys(
        [...ITEM_TYPES, "drawback"] as const,
        (name): ImageFilePath => {
            return `systems/${id}/images/item/${name}.svg`;
        },
    );

    constructor(data: PreCreate<ItemSourceAFMBE>, context: ItemConstructionContext<TParent> = {}) {
        super(data, context);
        this.parentItem = context.parentItem ?? null;
    }

    static getDefaultArtwork(itemData: ItemSourceAFMBE): { img: ImageFilePath } {
        return { img: this.DEFAULT_ICONS[itemData.type] };
    }

    static isItemType(type: Maybe<string>): type is ItemType {
        return R.isString(type) && R.isIncludedIn(type, ITEM_TYPES);
    }

    static async createDocuments<TDocument extends Document>(
        this: ConstructorOf<TDocument>,
        data?: (TDocument | DeepPartial<TDocument["_source"]>)[],
        operation?: Partial<DatabaseCreateOperation<TDocument["parent"]>>,
    ): Promise<TDocument[]>;
    static async createDocuments(
        data: (ItemAFMBE | PreCreate<ItemSourceAFMBE>)[] = [],
        operation: Partial<DatabaseCreateOperation<ActorAFMBE | ItemAFMBE | null>> = {},
    ): Promise<Item[]> {
        const parent = operation.parent;
        const sources = data.map((itemOrSource) => {
            return itemOrSource instanceof ItemAFMBE ? itemOrSource.toObject() : itemOrSource;
        });

        // check if this actor allows that kind of items
        if (parent instanceof ActorAFMBE) {
            const isValidItem = parent.system.isValidItem.bind(parent.system);
            const validSources = R.filter(sources, (source) => isValidItem(source));
            return super.createDocuments(validSources, operation as DatabaseCreateOperation<ActorAFMBE>);
        }

        // forward the creation to parent for subitems
        if (parent instanceof ItemAFMBE) {
            const keepId = operation.keepId ?? false;
            const isValidItem = parent.system.isValidSubItem.bind(parent.system);
            const subItems = parent._source.system.subItems.slice();
            const sources = R.pipe(
                data,
                R.filter((entry): entry is ItemAFMBE | ItemSourceAFMBE => isValidItem(entry)),
                R.map((entry): WithNonNullable<SubItemDataSource, "_id"> => {
                    const source = entry instanceof Item ? entry.toObject() : entry;
                    source._id = (keepId && source._id) || foundry.utils.randomID();
                    const item = new ItemAFMBE(source);
                    return item.toObject() as WithNonNullable<SubItemDataSource, "_id">;
                }),
            );

            if (sources.length === 0) return [];

            subItems.push(...sources);

            const returnedParent = await parent.update({ "system.subItems": subItems });
            if (!returnedParent) return [];

            const ids = R.map(sources, (source) => source._id);
            return returnedParent.subItems.filter(({ id }) => {
                return R.isIncludedIn(id, ids);
            });
        }

        return super.createDocuments(sources, operation as DatabaseCreateOperation<ActorAFMBE | null>);
    }

    static async updateDocuments<TDocument extends Document>(
        this: ConstructorOf<TDocument>,
        updates?: Record<string, unknown>[],
        operation?: Partial<DatabaseUpdateOperation<ActorAFMBE | ItemAFMBE | null>>,
    ): Promise<TDocument[]>;
    static async updateDocuments(
        updates: Record<string, unknown>[] = [],
        operation: Partial<DatabaseUpdateOperation<ActorAFMBE | ItemAFMBE | null>> = {},
    ): Promise<Item[]> {
        const parent = operation.parent;

        // forward the update to parent for subitems
        if (parent instanceof ItemAFMBE) {
            const changes = R.pipe(
                updates,
                R.filter((update): update is ItemSourceAFMBE & { _id: string } => R.isString(update._id)),
                R.indexBy(R.prop("_id")),
            );

            const subItems = R.map(parent.subItems.contents, (item): ItemSourceAFMBE => {
                const source = item._source;
                const update = changes[item.id];

                return update
                    ? foundry.utils.mergeObject(source, update, { inplace: false, applyOperators: true })
                    : source;
            });

            const returnedParent = await parent.update({ "system.subItems": subItems });
            return returnedParent?.subItems.filter(({ id }) => id in changes) ?? [];
        }

        return super.updateDocuments(updates, operation as DatabaseUpdateOperation<ActorAFMBE | null>);
    }

    static async deleteDocuments<TDocument extends Document>(
        this: ConstructorOf<TDocument>,
        ids?: string[],
        operation?: Partial<DatabaseDeleteOperation<ActorAFMBE | ItemAFMBE | null>>,
    ): Promise<TDocument[]>;
    static async deleteDocuments(
        ids: string[] = [],
        operation: Partial<DatabaseDeleteOperation<ActorAFMBE | ItemAFMBE | null>> = {},
    ): Promise<Item[]> {
        const parent = operation.parent;

        // forward the deletion to parent for subitems
        if (parent instanceof ItemAFMBE) {
            const removed = parent.subItems.filter((item) => R.isIncludedIn(item.id, ids));
            if (removed.length === 0) return [];

            const subItems = R.pipe(
                parent.subItems.contents,
                R.filter((item) => !R.isIncludedIn(item.id, ids)),
                R.map((item) => item._source),
            );

            await parent.update({ "system.subItems": subItems });

            return removed;
        }

        return super.deleteDocuments(ids, operation as DatabaseDeleteOperation<ActorAFMBE | null>);
    }

    /** the id chain up to the root parent */
    get chainId(): string {
        return this.parentItem ? `${this.parentItem.chainId}.${this.id}` : this.id;
    }

    get defaultArtwork(): { img: ImageFilePath } {
        return ItemAFMBE.getDefaultArtwork(this._source);
    }

    get mainEffect(): ActiveEffectAFMBE<this> | null {
        return this.effects.get(this.id) ?? null;
    }

    get rootParentItem(): ItemAFMBE<TParent> | null {
        return this.parentItem?.rootParentItem ?? this.parentItem;
    }

    // generate uuid that chain with parent items
    get uuid(): foundry.documents.ItemUUID {
        return this.parentItem ? `${this.parentItem.uuid}.Item.${this.id}` : super.uuid;
    }

    _initialize(options?: Record<string, unknown>): void {
        this.subItems ??= new SubItems(this);
        super._initialize(options);
    }

    getEmbeddedDocument(embeddedName: string, id: string, options: { strict: true }): Document;
    getEmbeddedDocument(embeddedName: string, id: string, options?: { strict?: boolean }): Document | undefined;
    getEmbeddedDocument(embeddedName: string, id: string, options?: { strict?: boolean }) {
        return embeddedName === "Item"
            ? this.subItems.get(id, options)
            : super.getEmbeddedDocument(embeddedName, id, options);
    }

    createEmbeddedDocuments(
        embeddedName: "ActiveEffect",
        data: PreCreate<ActiveEffectSource>[],
        operation?: Partial<DatabaseCreateOperation<this>>,
    ): Promise<ItemAFMBE[]>;
    createEmbeddedDocuments(
        embeddedName: "ActiveEffect",
        data: PreCreate<ActiveEffectSourceAFMBE>[],
        operation?: Partial<DatabaseCreateOperation<this>>,
    ): Promise<ItemAFMBE[]>;
    createEmbeddedDocuments(
        embeddedName: "Item",
        data: PreCreate<ItemSourceAFMBE>[],
        operation?: Partial<DatabaseCreateOperation<this>>,
    ): Promise<ItemAFMBE[]>;
    createEmbeddedDocuments(
        embeddedName: string,
        data: object[],
        operation: Partial<DatabaseCreateOperation<this>> = {},
    ) {
        if (embeddedName === "Item") {
            operation.parent = this;
            operation.pack = this.pack;
            return ItemAFMBE.createDocuments(data, operation);
        }
        return super.createEmbeddedDocuments(embeddedName, data, operation);
    }

    updateEmbeddedDocuments(
        embeddedName: string,
        updateData: EmbeddedDocumentUpdateData[],
        operation: Partial<DatabaseUpdateOperation<this>> = {},
    ): Promise<Document<Document>[]> {
        if (embeddedName === "Item") {
            operation.parent = this;
            operation.pack = this.pack;
            return ItemAFMBE.updateDocuments(updateData, operation) as any;
        }
        return super.updateEmbeddedDocuments(embeddedName, updateData, operation);
    }

    deleteEmbeddedDocuments(
        embeddedName: string,
        dataId: string[],
        operation: Partial<DatabaseDeleteOperation<this>> = {},
    ): Promise<Document<this, DataSchema>[]> {
        if (embeddedName === "Item") {
            operation.parent = this;
            operation.pack = this.pack;
            return ItemAFMBE.deleteDocuments(dataId, operation) as any;
        }
        return super.deleteEmbeddedDocuments(embeddedName, dataId, operation);
    }

    isOfType<T extends ItemType | "physical">(type: T): this is ItemInstances<this["parent"]>[T] {
        return type === "physical" ? R.isIncludedIn(this.type, ITEM_PHYSICAL_TYPES) : this.type === type;
    }

    prepareBaseData(): void {
        super.prepareBaseData();

        const parent = this.actor;
        const isValidItem = this.system.isValidSubItem.bind(this.system);

        for (const source of this.system.subItems) {
            if (!isValidItem(source)) continue;

            const previous = this.subItems.get(source._id ?? "");

            if (previous) {
                const diff = previous.updateSource(source);
                if (R.isEmpty(diff)) {
                    // foundry doesn't initialize on empty diff but we want to be sure it is done
                    previous._initialize();
                }
            } else {
                try {
                    const item = new ItemAFMBE(source, { parent, parentItem: this });
                    this.subItems.set(item.id, item);
                } catch (err: any) {
                    console.error(`[System] an error occurred while instantiating a sub-item in ${this.uuid}`, err);
                }
            }
        }

        const subItemsIds = this.system.subItems.map((source) => source._id ?? "");
        for (const item of this.subItems) {
            if (!R.isIncludedIn(item.id, subItemsIds)) {
                this.subItems.delete(item.id);
            }
        }
    }

    async update(
        data: Record<string, unknown> = {},
        operation: Partial<DatabaseUpdateOperation<ActorAFMBE | ItemAFMBE | null>> = {},
    ): Promise<this | undefined> {
        if (this.parentItem) {
            data._id = this.id;
            operation.parent = this.parentItem;
            operation.pack = this.parentItem.pack;
            const updated = await (this.constructor as typeof ItemAFMBE).updateDocuments([data], operation);
            return updated.shift() as this;
        }
        return super.update(data, operation);
    }

    async delete(
        operation: Partial<DatabaseDeleteOperation<ActorAFMBE | ItemAFMBE | null>> = {},
    ): Promise<this | undefined> {
        if (this.parentItem) {
            operation.parent = this.parentItem;
            operation.pack = this.parentItem.pack;
            const deleted = await (this.constructor as typeof ItemAFMBE).deleteDocuments([this.id], operation);
            return deleted.shift() as this;
        }
        return super.delete(operation);
    }

    async confirmDelete(): Promise<this | undefined> {
        const type = localize("TYPES.Item", this.type);
        const result = await foundry.applications.api.DialogV2.confirm({
            content: localize("afmbe.item.confirmDelete.content"),
            window: {
                title: localize("afmbe.item.confirmDelete.title", { name: this.name, type }),
            },
        });
        return result ? this.delete() : undefined;
    }
}

interface ItemAFMBE<TParent extends ActorAFMBE | null = ActorAFMBE | null> {
    readonly _source: ItemSourceAFMBE;
    readonly effects: EmbeddedCollection<ActiveEffectAFMBE<this>>;
    system: ItemDataModel<ItemAFMBE, ItemDataSchema>;
    readonly type: ItemType;
}

export { ItemAFMBE };
