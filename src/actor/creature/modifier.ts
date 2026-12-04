import { ModifierChangeData } from "active-effect";
import { ItemAFMBE } from "item";
import { localize } from "utils";
import { CreatureAFMBE, CreatureAttributeType, CreatureModifierAffects } from ".";

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> {
    #data: ModifierChangeData;

    constructor(
        data: ModifierChangeData,
        readonly actor: Maybe<TParent>,
        readonly item: Maybe<ItemAFMBE>,
    ) {
        this.#data = data;
    }

    static computeLabel(data: ModifierChangeData, item: Maybe<ItemAFMBE>) {
        return data.label || item?.name || localize("afmbe.actor.creature.modifier.label");
    }

    get active(): boolean {
        return !!this.#data.active;
    }

    get affects(): CreatureModifierAffects {
        return this.#data.affects ?? "all";
    }

    get label() {
        return CreatureModifier.computeLabel(this.#data, this.item);
    }

    get origin(): Maybe<ItemAFMBE> {
        return this.item;
    }

    get targets(): { attribute: CreatureAttributeType | null; traits: string[] } {
        return {
            attribute: this.#data.targets?.attribute ?? null,
            traits: this.#data.targets?.traits ?? [],
        };
    }

    get value() {
        return game.afmbe.utils.resolver.resolve(this.#data.value, {
            processOptions: { step: 1 },
            replacementData: game.afmbe.utils.resolver.createReplacementData(this),
        });
    }
}

export { CreatureModifier };
