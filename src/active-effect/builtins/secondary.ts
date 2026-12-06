import { ActiveEffectChangePhase } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { CREATURE_SECONDARIES, CreatureAFMBE, CreatureSecondaryField } from "actor";
import * as R from "remeda";
import { BaseEffectChange, EffectChangeModelProps, SecondaryChangeKey, SecondaryChangeSchemaExtension } from ".";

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

    static defineSchemaExtension(): SecondaryChangeSchemaExtension {
        return {
            attribute: new CreatureSecondaryField({ required: true, nullable: false }),
        };
    }

    getApplyUpdate(current: number): number {
        return current + this.resolveValue({ step: 1 });
    }
}

interface SecondaryActiveEffectChange extends EffectChangeModelProps<SecondaryChangeSchemaExtension> {}

export { SecondaryActiveEffectChange };
