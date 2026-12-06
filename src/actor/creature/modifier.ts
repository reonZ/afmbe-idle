import { ActiveEffectOriginData } from "active-effect";
import { ItemAFMBE } from "item";
import { localize } from "utils";
import { CreatureAFMBE, CreatureModifierData, CreatureModifierOptions, CreatureModifierTargets } from ".";

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> {
    #active: boolean;
    #actor: Maybe<TParent>;
    #item: Maybe<ItemAFMBE<TParent>>;
    #origin: DeepPartial<ActiveEffectOriginData>;
    #data: DeepPartial<CreatureModifierData>;

    constructor(
        data: DeepPartial<CreatureModifierData>,
        { actor, item, origin }: CreatureModifierOptions<TParent> = {},
    ) {
        this.#active = !!data.active;
        this.#actor = actor;
        this.#data = data;
        this.#item = item;
        this.#origin = origin ?? {};
    }

    get actor(): TParent | null {
        return this.#actor ?? this.item?.actor ?? null;
    }

    get active(): boolean {
        return this.#active;
    }
    set active(value) {
        this.#active = value;
    }

    get affects() {
        return this.#data.affects ?? "all";
    }

    get item(): ItemAFMBE<TParent> | null {
        return this.#item ?? null;
    }

    get label(): string {
        return this.#data.label || this.item?.name || localize("afmbe.actor.creature.modifier.label");
    }

    get origin(): ActiveEffectOriginData {
        return {
            actor: this.#origin.actor ?? null,
            item: this.#origin.item ?? null,
            token: this.#origin.token ?? null,
        };
    }

    get targets(): CreatureModifierTargets {
        return {
            attribute: this.#data.targets?.attribute ?? null,
            traits: this.#data.targets?.traits ?? [],
        };
    }

    get value(): number {
        return game.afmbe.fields.resolver.resolve(this.#data.value, {
            processOptions: { step: 1 },
            replacementData: game.afmbe.fields.resolver.createReplacementData(this),
        });
    }

    clone(): CreatureModifier {
        return new CreatureModifier(this, this);
    }
}

export { CreatureModifier };
