import { ActorModule } from "actor";
import * as R from "remeda";
import { localize } from "utils";
import { CREATURE_ATTRIBUTES, CreatureAFMBE, CreatureAttributeType } from ".";

class CreatureAttributeField<TRequired extends boolean, TNullable extends boolean> extends foundry.data.fields
    .StringField<CreatureAttributeType, CreatureAttributeType, TRequired, TNullable, true> {
    constructor({ label, required, nullable }: { label?: string; required: TRequired; nullable: TNullable }) {
        super({
            required,
            nullable,
            blank: false,
            initial: nullable && !required ? null : CREATURE_ATTRIBUTES[0],
            choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.ATTRIBUTE, R.prop("label")),
            label: label || "afmbe.actor.creature.attribute.label",
        });
    }
}

class CreatureAttributes<TParent extends CreatureAFMBE = CreatureAFMBE> extends ActorModule<TParent> {
    static getLabel(key: CreatureAttributeType): string {
        return localize("afmbe.actor.creature.attribute", key, "label");
    }

    static isAttributeType(key: Maybe<string>): key is CreatureAttributeType {
        return R.isIncludedIn(key, CREATURE_ATTRIBUTES);
    }

    _initialize(): void {
        for (const key of CREATURE_ATTRIBUTES) {
            this[key] = 0;
        }
    }

    toObect(): Record<CreatureAttributeType, number> {
        return R.fromKeys(CREATURE_ATTRIBUTES, (key) => this[key]);
    }
}

interface CreatureAttributes extends Record<CreatureAttributeType, number> {}

export { CreatureAttributeField, CreatureAttributes };
