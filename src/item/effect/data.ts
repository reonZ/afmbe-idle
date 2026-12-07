import { PositiveIntergerValueField } from "fields";
import { ItemDataModel, ItemDataSource } from "item";
import { getDocumentFromUUIDSync } from "utils";
import { EffectItemAFMBE, EffectItemDataSchema, EffectItemDataSource, EffectItemOrigin } from ".";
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

        const origin = foundry.utils.deepClone((this as EffectItemDataSource).origin);
        // maybe this isn't needed, but just in case preparation order matters, we make it a getter
        Object.defineProperty(this, "origin", {
            get(): EffectItemOrigin {
                return {
                    actor: getDocumentFromUUIDSync("Actor", origin.actor),
                    item: getDocumentFromUUIDSync("Item", origin.item),
                    token: getDocumentFromUUIDSync("Token", origin.token),
                };
            },
        });
    }
}

interface EffectItemDataModel<TParent extends EffectItemAFMBE = EffectItemAFMBE> extends Omit<
    EffectItemDataSource,
    keyof ItemDataSource | "origin"
> {
    get origin(): EffectItemOrigin;
}

export { EffectItemDataModel };
