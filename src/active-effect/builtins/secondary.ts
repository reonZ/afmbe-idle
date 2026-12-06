import { ActiveEffectChangePhase } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { CREATURE_SECONDARIES, CreatureAFMBE, CreatureSecondaryField } from "actor";
import { ValueFieldResolverProcessOptions } from "fields";
import * as R from "remeda";
import { ActiveEffectChangeModelProps, BaseEffectChange, SecondaryChangeKey, SecondaryChangeSchemaExtension } from ".";

class SecondaryActiveEffectChange extends BaseEffectChange<
    CreatureAFMBE,
    SecondaryChangeKey,
    SecondaryChangeSchemaExtension,
    number
> {
    static type: "secondary" = "secondary";

    static changeKeys: SecondaryChangeKey[] = R.map(
        CREATURE_SECONDARIES,
        (key): SecondaryChangeKey => `system.${key}.max`,
    );

    static changePhases: ActiveEffectChangePhase[] = ["final"];

    static fieldKeys: string[] = ["attribute", "value"];

    static defineExtensionSchema(): SecondaryChangeSchemaExtension {
        return {
            attribute: new CreatureSecondaryField({ required: true, nullable: false }),
        };
    }

    getApplyUpdate(current: number): number {
        return current + this.resolveValue();
    }

    getValueProcessOptions(): ValueFieldResolverProcessOptions {
        return { step: 1 };
    }
}

interface SecondaryActiveEffectChange extends ActiveEffectChangeModelProps<SecondaryChangeSchemaExtension> {}

export { SecondaryActiveEffectChange };
