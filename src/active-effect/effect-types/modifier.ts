import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { CreatureModifier, CreatureModifierSchema, CreatureModifiersField } from "actor";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectTypeAFMBE, ActiveEffectTypeField, ActiveEffectTypeFieldConfigs } from ".";
import { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";

class ModifierActiveEffectType extends ActiveEffectTypeAFMBE<CreatureModifier> {
    #fields?: ModifierField[];

    get fields(): ModifierField[] {
        if (this.#fields) {
            return this.#fields;
        }

        const fieldsIndex = ["label", "active", "value", "affects", "attribute"] as const;
        const schema = new foundry.data.fields.SchemaField(CreatureModifiersField.defineSchema());

        this.#fields = R.pipe(
            {
                ...R.omit(schema.fields, ["origin", "targets"]),
                attribute: schema.fields.targets.fields.attribute,
            },
            R.entries(),
            R.map(([key, field]): ModifierField => {
                return [key, field] as const;
            }),
            R.sortBy(([key]) => fieldsIndex.indexOf(key)),
        );

        return this.#fields;
    }

    get id(): "rollModifier" {
        return "rollModifier";
    }

    get key(): string {
        return "system.modifiers";
    }

    get template(): string {
        return "systems/afmbe-idle/templates/effect/add-modifier.hbs";
    }

    createActiveEffect(parent: ItemAFMBE, data: DeepPartial<CreatureModifier> = {}): Promise<ItemAFMBE[]> {
        data.label ||= parent.name;
        data.affects ??= "all";
        data.value ??= 1;

        const source: PreCreate<ActiveEffectSource> = {
            name: data.label,
            system: {
                changes: [
                    {
                        key: "system.modifiers",
                        phase: "final",
                        type: "add",
                        value: data,
                    },
                ],
            },
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source]);
    }

    getEntries(item: ItemAFMBE, data: CreatureModifier): ActiveEffectTypeField[] {
        return R.map(this.fields, ([key, field]): ActiveEffectTypeField => {
            return {
                configs: this.#getConfigs(key, item, data),
                field,
                value: this.#getValue(key, data),
            };
        });
    }

    validateSource(value: DeepPartial<CreatureModifier>): false | CreatureModifier {
        throw new Error("Method not implemented.");
    }

    #getConfigs(key: FieldKey, item: ItemAFMBE, data: CreatureModifier): ActiveEffectTypeFieldConfigs | undefined {
        switch (key) {
            case "label":
                return { placeholder: data.label || item.name, label: true };
            default:
                return { label: true };
        }
    }

    #getValue(key: FieldKey, data: CreatureModifier): JSONValue {
        switch (key) {
            case "attribute":
                return data.targets?.attribute;
            default:
                return data[key];
        }
    }
}

type FieldKey = keyof Omit<CreatureModifierSchema, "origin" | "targets"> | "attribute";

type ModifierField = [FieldKey, DataField];

export { ModifierActiveEffectType };
