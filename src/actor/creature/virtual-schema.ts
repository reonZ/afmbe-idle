import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ActorAFMBE } from "actor";
import * as R from "remeda";
import { CreatureModifier, CreatureModifierData, CreatureModifierSchema } from ".";
import fields = foundry.data.fields;

class CreatureModifiersField extends fields.SchemaField<CreatureModifierSchema> {
    constructor() {
        super(CreatureModifier.defineSchema());
    }

    test<T extends CreatureModifier[]>(value: T): T | undefined {
        return value;
    }

    applyChange<T>(current: T, model: foundry.abstract.DataModel, change: ActiveEffectChangeData): T | undefined {
        if (!R.isArray(current)) return;
        if (!(model instanceof ActorAFMBE) || !model.isOfType("creature")) return;

        const data = change.value;
        if (!R.isObjectType(data)) return;

        const source: DeepPartial<CreatureModifierData> = {
            ...data,
            origin: change.effect?.item?.uuid ?? null,
        };

        const modifier = new CreatureModifier(source, { parent: model });
        return current.concat(modifier) as T;
    }
}

export { CreatureModifiersField };
