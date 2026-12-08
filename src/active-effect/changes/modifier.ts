import { CreatureAFMBE, CreatureModifier, CreatureModifierData, CreatureModifierSchema } from "actor";
import * as R from "remeda";
import { ActiveEffectChangeFieldKey, ActiveEffectChangeTemplateFieldConfigs, BaseActiveEffectChange } from ".";

class ModifierActiveEffectChange extends BaseActiveEffectChange<
    CreatureModifierSchema,
    CreatureAFMBE,
    CreatureModifier[]
> {
    static type: "modifier" = "modifier";
    static changeKeys: string[] = ["system.modifiers"];
    static fieldKeys: ActiveEffectChangeFieldKey<CreatureModifierSchema>[] = [
        "value.active",
        "value.label",
        "value.value",
        "value.affects",
        "value.targets.attribute",
    ];

    static defineValueSchema(): CreatureModifierSchema {
        return CreatureModifier.defineSchema();
    }

    static isValidTargetValue(value: unknown): boolean {
        return R.isArray(value);
    }

    applyChange(current: CreatureModifier[]): CreatureModifier[] {
        const modifier = new CreatureModifier(this.value, { parent: this.actor, origin: this.item });
        return current.concat(modifier);
    }

    getTemplateDataConfigs(
        name: ActiveEffectChangeFieldKey<CreatureModifierSchema>,
    ): ActiveEffectChangeTemplateFieldConfigs {
        switch (name) {
            case "value.label":
                return { label: true, placeholder: CreatureModifier.computeLabel(this.value, this.item) };
            default:
                return { label: true };
        }
    }
}

interface ModifierActiveEffectChange {
    value: CreatureModifierData;
}

export { ModifierActiveEffectChange };
