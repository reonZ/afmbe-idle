import * as R from "remeda";
import { localize } from "utils";
import { CreatureAFMBE } from "..";

class CreatureEssence<TParent extends CreatureAFMBE = CreatureAFMBE> {
    constructor(readonly parent: TParent) {
        const attributes = this.parent.system.attributes.toObect();
        this.max = R.sum(R.values(attributes));
        this.value = Math.min(this.parent.system.essence.value, this.max);
    }

    get label(): string {
        return localize("afmbe.actor.creature.essence.label");
    }

    update(value: number): Promise<TParent | undefined> {
        return this.parent.update({ "system.essence.value": Math.min(value, this.max) });
    }
}

interface CreatureEssence extends ValueAndMax {}

export { CreatureEssence };
