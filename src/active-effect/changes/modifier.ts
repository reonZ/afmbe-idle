import { CreatureAFMBE, CreatureModifier, CreatureModifierSchema } from "actor";
import * as R from "remeda";
import { BaseActiveEffectChange } from ".";

class ModifierActiveEffectChange extends BaseActiveEffectChange<
    CreatureModifierSchema,
    CreatureAFMBE,
    CreatureModifier[]
> {
    static type: "modifier" = "modifier";
    static changeKeys: string[] = ["system.modifiers"];
    static fieldKeys: string[] = ["value.value"];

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
}

export { ModifierActiveEffectChange };
