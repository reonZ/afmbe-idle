import { localize } from "utils";
import { CreatureAFMBE } from "..";

class CreatureEndurance<TParent extends CreatureAFMBE = CreatureAFMBE> {
    constructor(readonly parent: TParent) {
        const { constitution, strength, willpower } = this.parent.system.attributes;
        this.max = (constitution + strength + willpower) * 3 + 5;
        this.value = Math.min(this.parent.system.endurance.value, this.max);
    }

    get label(): string {
        return localize("afmbe.actor.creature.endurance.label");
    }

    update(value: number): Promise<TParent | undefined> {
        return this.parent.update({ "system.endurance.value": Math.min(value, this.max) });
    }
}

interface CreatureEndurance extends ValueAndMax {}

export { CreatureEndurance };
