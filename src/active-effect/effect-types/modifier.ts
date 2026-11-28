import { CreatureAttributeType, CreatureModifier, CreatureModifierAffects } from "actor";
import { ItemAFMBE } from "item";
import { ActiveEffectTypeAFMBE } from ".";
import { configToSelectOptions } from "utils";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";

class ModifierActiveEffectType extends ActiveEffectTypeAFMBE<CreatureModifier, ModifierActiveEffectOptions> {
    get id(): "rollModifier" {
        return "rollModifier";
    }

    get key(): string {
        return "system.modifiers";
    }

    get template(): string {
        return "systems/afmbe-idle/templates/effect/add-modifier.hbs";
    }

    options(): ModifierActiveEffectOptions {
        return {
            affects: configToSelectOptions(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS),
            attributes: configToSelectOptions(CONFIG.AFMBE.ACTOR.CREATURE.ATTRIBUTE),
        };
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

    validateSource(value: DeepPartial<CreatureModifier>): false | CreatureModifier {
        throw new Error("Method not implemented.");
    }
}

type ModifierActiveEffectOptions = {
    affects: SelectOption<CreatureModifierAffects>[];
    attributes: SelectOption<CreatureAttributeType>[];
};

export { ModifierActiveEffectType };
