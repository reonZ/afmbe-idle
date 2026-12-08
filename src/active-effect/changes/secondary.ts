import { ActiveEffectChangePhase } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { CREATURE_SECONDARIES, CreatureSecondaryField } from "actor";
import { ResolvableValueField } from "fields";
import * as R from "remeda";
import { ActiveEffectChangeFieldKey, BaseActiveEffectChange, SecondaryChangeKey, SecondaryEffectValueSchema } from ".";

class SecondaryActiveEffectChange extends BaseActiveEffectChange<SecondaryEffectValueSchema> {
    static type: "secondary" = "secondary";
    static fieldKeys: ActiveEffectChangeFieldKey<SecondaryEffectValueSchema>[] = ["value.attribute", "value.value"];
    static changePhases: ActiveEffectChangePhase[] = ["final"];
    static changeKeys: SecondaryChangeKey[] = R.map(
        CREATURE_SECONDARIES,
        (key): SecondaryChangeKey => `system.${key}.max`,
    );

    static defineValueSchema(): SecondaryEffectValueSchema {
        return {
            attribute: new CreatureSecondaryField({ required: true, nullable: false }),
            value: new ResolvableValueField(),
        };
    }

    validateSource(source: this["_source"]): void {
        source.key = `system.${source.value.attribute}.max` satisfies SecondaryChangeKey;
    }
}

interface SecondaryActiveEffectChange {
    value: ModelPropsFromSchema<SecondaryEffectValueSchema>;
}

export { SecondaryActiveEffectChange };
