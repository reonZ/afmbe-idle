import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataModel } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";

class ValueFieldResolver extends foundry.data.fields.NumberField<number, number, true, false, true> {
    constructor() {
        super({
            required: true,
            nullable: false,
            initial: 0,
        });
    }

    applyChange<T>(
        current: T,
        model: DataModel,
        change: ActiveEffectChangeData,
        options?: { replacementData?: Record<string, any> },
    ): T {
        change.value = this.resolve(change.value, options?.replacementData);
        return super.applyChange(current, model, change, options);
    }

    resolve(value: JSONValue, replacementData: Record<string, any> = {}): number {
        try {
            const resolved = this._castChangeDelta(value, replacementData);
            return resolved;
        } catch (error: any) {
            console.warn(error);
            return 0;
        }
    }
}

export { ValueFieldResolver };
