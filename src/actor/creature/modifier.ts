import { ActiveEffectOriginData } from "active-effect";
import { ItemAFMBE } from "item";
import { localize } from "utils";
import {
    CreatureAFMBE,
    CreatureAttributeType,
    CreatureModifierAffects,
    CreatureModifierData,
    CreatureModifierOptions,
} from ".";

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> {
    #actor: Maybe<TParent>;
    #data: CreatureModifierData;
    #item: Maybe<ItemAFMBE>;
    #origin: Maybe<ActiveEffectOriginData>;
    active: boolean;

    constructor(data: CreatureModifierData, { actor, item, origin }: CreatureModifierOptions<TParent> = {}) {
        this.#actor = actor;
        this.#data = data;
        this.#item = item;
        this.#origin = origin;
        this.active = !!data.active;
    }

    static computeLabel(data: { label?: string }, item: Maybe<ItemAFMBE>) {
        return data.label || item?.name || localize("afmbe.actor.creature.modifier.label");
    }

    get actor(): Maybe<TParent> {
        return this.#actor;
    }

    get affects(): CreatureModifierAffects {
        return this.#data.affects ?? "all";
    }

    get item(): Maybe<ItemAFMBE> {
        return this.#item;
    }

    get label(): string {
        return CreatureModifier.computeLabel(this.#data, this.item);
    }

    get origin(): Maybe<ActiveEffectOriginData> {
        return this.#origin;
    }

    get targets(): { attribute: CreatureAttributeType | null; traits: string[] } {
        return {
            attribute: this.#data.targets?.attribute ?? null,
            traits: this.#data.targets?.traits ?? [],
        };
    }

    get value() {
        return game.afmbe.fields.resolver.resolve(this.#data.value, {
            processOptions: { step: 1 },
            replacementData: game.afmbe.fields.resolver.createReplacementData(this),
        });
    }

    clone(): CreatureModifier {
        const data = foundry.utils.deepClone(this.#data);
        return new CreatureModifier(data, this);
    }
}

export { CreatureModifier };
