import { CreatureModifier } from "actor";
import { BaseActiveEffectChange, ModifierChangeValueSchema } from ".";
import * as R from "remeda";

class ModifierActiveEffectChange extends BaseActiveEffectChange<ModifierChangeValueSchema> {
    static type: "modifier" = "modifier";
    static changeKeys: string[] = ["system.modifiers"];
    static fieldKeys: string[] = [...super.fieldKeys];

    static defineValueExtensionSchema(): ModifierChangeValueSchema {
        const schema = CreatureModifier.defineSchema();
        return R.omit(schema, ["origin", "value"]);
    }
}

export { ModifierActiveEffectChange };
