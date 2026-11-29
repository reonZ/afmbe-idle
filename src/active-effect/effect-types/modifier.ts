import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { CreatureModifier, CreatureModifierSchema, CreatureModifiersField } from "actor";
import { ItemAFMBE } from "item";
import { ActiveEffectTypeAFMBE } from ".";

class ModifierActiveEffectType extends ActiveEffectTypeAFMBE<
    CreatureModifier,
    ModifierActiveEffectOptions,
    CreatureModifierSchema
> {
    get id(): "rollModifier" {
        return "rollModifier";
    }

    get key(): string {
        return "system.modifiers";
    }

    get schema(): CreatureModifierSchema {
        return CreatureModifiersField.defineSchema();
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

    options(item: ItemAFMBE, data: CreatureModifier): ModifierActiveEffectOptions {
        return {
            label: {
                placeholder: data.label || item.name,
            },
        };
    }

    validateSource(value: DeepPartial<CreatureModifier>): false | CreatureModifier {
        throw new Error("Method not implemented.");
    }
}

type ModifierActiveEffectOptions = {
    label: {
        placeholder: string;
    };
};

export { ModifierActiveEffectType };
