import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ActiveEffectChangeFieldKey, BaseActiveEffectChange } from ".";
import { ValueFieldResolverProcessOptions } from "fields";

class SpeedActiveEffectChange extends BaseActiveEffectChange {
    static type: "speed" = "speed";
    static changeKeys: string[] = ["system.speed.base"];
    static changePhases: ActiveEffectChangePhase[] = ["final"];
    static changeTypes: ActiveEffectChangeType[] = ["add", "multiply"];
    static fieldKeys: ActiveEffectChangeFieldKey[] = ["type", "value.value", "priority"];

    getValueProcessOptions(): ValueFieldResolverProcessOptions {
        return { step: this.type === "add" ? 1 : undefined };
    }
}

export { SpeedActiveEffectChange };
