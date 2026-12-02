import { DataField } from "@7h3laughingman/foundry-types/client/data/fields.mjs";
import { ActorDataModel, ActorDataSource } from "actor";
import { TaskApplicationAFMBE, TaskApplicationData } from "application";
import { PositiveIntergerValueField, ResolvableNumberField } from "fields";
import * as R from "remeda";
import {
    CREATURE_SECONDARIES,
    CreatureAFMBE,
    CreatureAttributes,
    CreatureDataSchema,
    CreatureDataSource,
    CreatureEndurance,
    CreatureEssence,
    CreatureLife,
    CreatureModifier,
    CreatureModifiersField,
    CreatureSpeed,
} from ".";
import { ItemAFMBE } from "item";

const NUMBER_FIELDS = [...CREATURE_SECONDARIES, "attributes", "speed"] as const;

class CreatureDataModel<
    TParent extends CreatureAFMBE = CreatureAFMBE,
    TSchema extends CreatureDataSchema = CreatureDataSchema,
> extends ActorDataModel<TParent, TSchema> {
    static #modifiersField = new CreatureModifiersField();
    static #numberField = new ResolvableNumberField({ integer: false });
    modifiers: CreatureModifier[] = [];

    static defineSchema(): CreatureDataSchema {
        return {
            ...super.defineSchema(),
            endurance: new PositiveIntergerValueField(),
            essence: new PositiveIntergerValueField(),
            life: new PositiveIntergerValueField(),
        };
    }

    getFieldForProperty(pathOrKey: string[] | string): DataField | undefined {
        const key = R.isArray(pathOrKey) ? pathOrKey[0] : R.split(pathOrKey, ".")[0];

        if (key === "modifiers") {
            return CreatureDataModel.#modifiersField;
        } else if (R.isIncludedIn(key, NUMBER_FIELDS)) {
            return CreatureDataModel.#numberField;
        }

        return super.getFieldForProperty(pathOrKey);
    }

    // we prepare secondary attributes after primary attributes have been prepared AND modified by active effects
    prepareDerivedData(): void {
        super.prepareDerivedData();

        this.endurance = new CreatureEndurance(this.parent);
        this.essence = new CreatureEssence(this.parent);
        this.life = new CreatureLife(this.parent);
        this.speed = new CreatureSpeed(this.parent);
    }

    resolveModifier(modifier: CreatureModifier) {
        const item = fromUuidSync(modifier.origin ?? "");
        const replacementData = { actor: this.parent, item: item instanceof ItemAFMBE ? item : null };
        return CreatureDataModel.#numberField.resolve(modifier.value, replacementData);
    }

    rollTask(options?: TaskApplicationData): TaskApplicationAFMBE {
        return TaskApplicationAFMBE.create(this.parent, options);
    }
}

interface CreatureDataModel<
    TParent extends CreatureAFMBE = CreatureAFMBE,
    TSchema extends CreatureDataSchema = CreatureDataSchema,
> extends Omit<CreatureDataSource, keyof ActorDataSource> {
    attributes: CreatureAttributes;
    endurance: CreatureEndurance;
    essence: CreatureEssence;
    life: CreatureLife;
    speed: CreatureSpeed;
}

export { CreatureDataModel };
