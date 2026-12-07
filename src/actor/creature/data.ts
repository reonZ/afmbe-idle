import { DataField, SchemaField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActorDataModel, ActorDataSource } from "actor";
import { TaskApplicationAFMBE, TaskApplicationData } from "application";
import { PositiveIntergerValueField } from "fields";
import {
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
    CreatureVirtualSchema,
} from ".";

class CreatureDataModel<
    TParent extends CreatureAFMBE = CreatureAFMBE,
    TSchema extends CreatureDataSchema = CreatureDataSchema,
    TVirtualSchema extends CreatureVirtualSchema = CreatureVirtualSchema,
> extends ActorDataModel<TParent, TSchema> {
    static _virtualSchema: SchemaField<CreatureVirtualSchema>;

    modifiers: CreatureModifier[] = [];

    static defineSchema(): CreatureDataSchema {
        return {
            ...super.defineSchema(),
            endurance: new PositiveIntergerValueField(),
            essence: new PositiveIntergerValueField(),
            life: new PositiveIntergerValueField(),
        };
    }

    static defineVirtualSchema(): CreatureVirtualSchema {
        return {
            modifiers: new CreatureModifiersField(),
        };
    }

    static get virtualSchema(): SchemaField<CreatureVirtualSchema> {
        if (this.hasOwnProperty("_virtualSchema")) {
            return this._virtualSchema;
        }

        Object.defineProperty(this, "_virtualSchema", {
            value: new foundry.data.fields.SchemaField(this.defineVirtualSchema()),
            writable: false,
            enumerable: false,
            configurable: true,
        });

        return this._virtualSchema;
    }

    get virtualSchema(): SchemaField<TVirtualSchema> {
        return (this.constructor as typeof CreatureDataModel).virtualSchema as SchemaField<TVirtualSchema>;
    }

    getFieldForProperty(pathOrKey: string | string[]): DataField | undefined {
        return this.virtualSchema.getField(pathOrKey) ?? super.getFieldForProperty(pathOrKey);
    }

    // we prepare secondary attributes after primary attributes have been prepared AND modified by active effects
    prepareDerivedData(): void {
        super.prepareDerivedData();

        this.endurance = new CreatureEndurance(this.parent);
        this.essence = new CreatureEssence(this.parent);
        this.life = new CreatureLife(this.parent);
        this.speed = new CreatureSpeed(this.parent);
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
