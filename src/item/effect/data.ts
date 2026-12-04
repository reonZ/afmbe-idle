import { PositiveIntergerValueField } from "fields";
import { ItemDataModel, ItemDataSource } from "item";
import { getDocumentFromUUIDSync } from "utils";
import { EffectItemDataSchema, EffectItemDataSource, EffectItemAFMBE, EffectItemOriginSource } from ".";
import fields = foundry.data.fields;

class EffectItemDataModel<TParent extends EffectItemAFMBE = EffectItemAFMBE> extends ItemDataModel<
    TParent,
    EffectItemDataSchema
> {
    static defineSchema(): EffectItemDataSchema {
        return {
            ...super.defineSchema(),
            level: new PositiveIntergerValueField({
                min: 1,
            }),
            origin: new fields.SchemaField({
                actor: new fields.DocumentUUIDField({
                    type: "Actor",
                }),
                item: new fields.DocumentUUIDField({
                    type: "Item",
                }),
                token: new fields.DocumentUUIDField({
                    embedded: true,
                    type: "Token",
                }),
            }),
        };
    }

    prepareBaseData(): void {
        super.prepareBaseData();

        const source = this as EffectItemDataSource;

        this.origin = {
            actor: getDocumentFromUUIDSync("Actor", source.origin.actor),
            item: getDocumentFromUUIDSync("Item", source.origin.item),
            token: getDocumentFromUUIDSync("Token", source.origin.token),
        };
    }
}

interface EffectItemDataModel<TParent extends EffectItemAFMBE = EffectItemAFMBE> extends Omit<
    EffectItemDataSource,
    keyof ItemDataSource | "origin"
> {
    origin: EffectItemOriginSource;
}

export { EffectItemDataModel };
