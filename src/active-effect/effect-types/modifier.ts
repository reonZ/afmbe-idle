import { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { CreatureModifier, CreatureModifierSchema, CreatureModifiersField } from "actor";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectTypeAFMBE, ActiveEffectTypeFieldConfigs } from ".";

class ModifierActiveEffectType extends ActiveEffectTypeAFMBE<CreatureModifier, ModifierEffectFieldKey> {
    #fields?: ModifierEffectField[];

    get fields(): ModifierEffectField[] {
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
            R.map(([key, field]): ModifierEffectField => {
                return [key, field] as const;
            }),
            R.sortBy(([key]) => fieldsIndex.indexOf(key)),
        );

        return this.#fields;
    }

    get id(): "rollModifier" {
        return "rollModifier";
    }

    get keys(): string[] {
        return ["system.modifiers"];
    }

    createActiveEffect(parent: ItemAFMBE): Promise<ItemAFMBE[]> {
        const data = {};
        this.validateSource(parent, data);

        const source: PreCreate<ActiveEffectSource> = {
            name: parent.name,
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

    getConfigs(
        parent: ItemAFMBE,
        key: ModifierEffectFieldKey,
        data: CreatureModifier,
    ): ActiveEffectTypeFieldConfigs | undefined {
        switch (key) {
            case "label":
                return { placeholder: data.label || parent.name, label: true };
            default:
                return { label: true };
        }
    }

    getValue(_parent: ItemAFMBE, key: ModifierEffectFieldKey, data: CreatureModifier): JSONValue {
        switch (key) {
            case "attribute":
                return data.targets?.attribute;
            default:
                return data[key];
        }
    }

    validateSource(parent: ItemAFMBE, data: DeepPartial<CreatureModifier>) {
        data.label ||= parent.name;
        data.affects ??= "all";
        data.value ||= 1;
    }
}

type ModifierEffectFieldKey = keyof Omit<CreatureModifierSchema, "origin" | "targets"> | "attribute";

type ModifierEffectField = [ModifierEffectFieldKey, DataField];

export { ModifierActiveEffectType };
