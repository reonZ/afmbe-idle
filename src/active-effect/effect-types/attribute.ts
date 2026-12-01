import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataField, ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { CREATURE_ATTRIBUTES, CreatureAttributeField } from "actor";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectTypeAFMBE } from ".";
import fields = foundry.data.fields;

class AttributeActiveEffectType extends ActiveEffectTypeAFMBE<AttributeEffectData> {
    #fields?: [FieldKey, DataField][];

    get fields(): [FieldKey, DataField][] {
        if (this.#fields) {
            return this.#fields;
        }

        const schema = new fields.SchemaField<AttributeEffectSchema>({
            attribute: new CreatureAttributeField({ nullable: false, required: true }),
            value: new fields.NumberField({
                required: true,
                nullable: false,
                initial: 1,
                integer: true,
                label: "afmbe.effect.value",
            }),
        });

        this.#fields = R.map(["attribute", "value"] as const, (key) => [key, schema.fields[key]]);

        return this.#fields;
    }

    get id(): "attributeBoost" {
        return "attributeBoost";
    }

    get keys(): string[] {
        return R.map(CREATURE_ATTRIBUTES, (key) => `system.attributes.${key}`);
    }

    createActiveEffect(parent: ItemAFMBE): Promise<ItemAFMBE[]> {
        const data = {};
        this.validateSource(parent, data);

        const source: PreCreate<ActiveEffectSource> = {
            name: parent.name,
            system: {
                changes: [
                    {
                        key: `system.attributes.${CREATURE_ATTRIBUTES[0]}`,
                        phase: "initial",
                        type: "add",
                        value: data,
                    },
                ],
            },
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source]);
    }

    updateSource(parent: ItemAFMBE, change: ActiveEffectChangeData, value: DeepPartial<AttributeEffectData>) {
        super.updateSource(parent, change, value);

        const attribute = value.attribute ?? CREATURE_ATTRIBUTES[0];
        change.key = `system.attributes.${attribute}`;
    }

    validateSource(_parent: ItemAFMBE, data: DeepPartial<AttributeEffectData>) {
        data.attribute ??= CREATURE_ATTRIBUTES[0];
        data.value ||= 1;
    }
}

type FieldKey = keyof AttributeEffectSchema;

type AttributeEffectSchema = {
    attribute: CreatureAttributeField<true, false>;
    value: fields.NumberField<number, number, true, false, true>;
};

type AttributeEffectData = ModelPropsFromSchema<AttributeEffectSchema>;

export { AttributeActiveEffectType };
