import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataModel } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { EffectChangeValueOptions } from "./types";
import * as R from "remeda";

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

    resolve(
        value: JSONValue,
        {
            processOptions,
            replacementData = {},
        }: { processOptions?: EffectChangeValueOptions; replacementData?: Record<string, any> } = {},
    ): number {
        try {
            const resolved = this._castChangeDelta(value, replacementData);
            return this.processValue(resolved, processOptions);
        } catch (error: any) {
            console.warn(error);
            return 0;
        }
    }

    processValue(value: number, { max, min, step }: EffectChangeValueOptions = {}): number {
        if (R.isNumber(step)) {
            let base = 0;

            if (R.isNumber(min)) {
                value = Math.max(value, (base = min));
            }

            value = value.toNearest(step, "round", base);

            if (R.isNumber(max)) {
                value = Math.min(value, max.toNearest(step, "floor", base));
            }
        } else {
            if (R.isNumber(min)) {
                value = Math.max(value, min);
            }

            if (R.isNumber(max)) {
                value = Math.min(value, max);
            }
        }

        return value;
    }
}

export { ValueFieldResolver };
