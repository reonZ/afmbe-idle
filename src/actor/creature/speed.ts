import { ActorModule } from "actor";
import { CreatureAFMBE } from "..";
import { localize } from "utils";

class CreatureSpeed<TParent extends CreatureAFMBE = CreatureAFMBE> extends ActorModule<TParent> {
    get label(): string {
        return localize("afmbe.actor.creature.speed.label");
    }

    get shortUnit(): string {
        return localize("afmbe.actor.creature.speed", this.useMetric ? "mps" : "yps");
    }

    get shortValue(): number {
        return this.base / 2;
    }

    get stringified(): string {
        return `${this.value} ${this.unit} (${this.shortValue} ${this.shortUnit})`;
    }

    get unit(): string {
        return localize("afmbe.actor.creature.speed", this.useMetric ? "kph" : "mph");
    }

    get useMetric(): boolean {
        return game.afmbe.settings.metric;
    }

    get value(): number {
        return this.base * (this.useMetric ? 1.5 : 1);
    }

    _initialize() {
        const { constitution, dexterity } = this.parent.system.attributes;
        this.base = (constitution + dexterity) * 2;
    }
}

interface CreatureSpeed extends CreatureSpeedSource {}

type CreatureSpeedSource = { base: number };

export { CreatureSpeed };
