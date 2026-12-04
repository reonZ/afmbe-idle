import { ModifierChangeData } from "active-effect";
import { ItemAFMBE } from "item";
import { localize } from "utils";
import { CreatureAFMBE, CreatureAttributeType, CreatureModifierAffects, CreatureModifierData } from ".";

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> {
    #data: CreatureModifierData;
    active: boolean;

    constructor(
        data: CreatureModifierData,
        readonly actor: TParent,
        readonly item?: ItemAFMBE | null,
    ) {
        this.#data = data;
        this.active = !!data.active;
    }

    static computeLabel(data: DeepPartial<ModifierChangeData>, item: Maybe<ItemAFMBE>) {
        return data.label || item?.name || localize("afmbe.actor.creature.modifier.label");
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

    clone(): CreatureModifier {
        const data = foundry.utils.deepClone(this.#data);
        return new CreatureModifier(data, this.actor, this.item);
    }
}

export { CreatureModifier };
