import { ItemAFMBE } from "item";
import { localize, signedNumber } from "utils";
import { CreatureAFMBE, CreatureAttributeType, CreatureModifierAffects, CreatureModifierData } from ".";
import { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> {
    #data: CreatureModifierData;
    active: boolean;

    constructor(
        data: CreatureModifierData,
        readonly actor?: TParent | null,
        readonly item?: ItemAFMBE | null,
    ) {
        this.#data = data;
        this.active = !!data.active;
    }

    static computeLabel(data: { label?: string }, item: Maybe<ItemAFMBE>) {
        return data.label || item?.name || localize("afmbe.actor.creature.modifier.label");
    }

    get affects(): CreatureModifierAffects {
        return this.#data.affects ?? "all";
    }

    get label(): string {
        return CreatureModifier.computeLabel(this.#data, this.item);
    }

    get origin(): ItemUUID | null {
        return this.item?.uuid ?? null;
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
        return new CreatureModifier(data, this.actor, this.item);
    }
}

export { CreatureModifier };
