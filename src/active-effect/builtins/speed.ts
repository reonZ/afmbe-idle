import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { CreatureAFMBE } from "actor";
import { BaseEffectChange, EffectChangeModelProps, SpeedChangeKey, SpeedChangeSchemaExtension } from ".";

class SpeedActiveEffectChange extends BaseEffectChange<
    CreatureAFMBE,
    SpeedChangeKey,
    SpeedChangeSchemaExtension,
    number
> {
    static type: "speed" = "speed";

    static changeKeys: SpeedChangeKey[] = ["system.speed.base"];

    static changePhases: ActiveEffectChangePhase[] = ["final"];

    static changeTypes: ActiveEffectChangeType[] = ["add", "multiply"];

    getApplyUpdate(current: number): number | undefined {
        const value = this.resolveValue();

        if (this.type === "add") {
            return current + value;
        } else if (this.type === "multiply") {
            return current * value;
        }
    }
}

interface SpeedActiveEffectChange extends EffectChangeModelProps<SpeedChangeSchemaExtension> {}

export { SpeedActiveEffectChange };
