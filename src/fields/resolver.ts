import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataModel } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActorAFMBE } from "actor";
import { EffectItemOrigin, ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";

class ResolvableValueField extends foundry.data.fields.StringField<string, string, true, false, true> {
    constructor() {
        super({
            required: true,
            nullable: false,
            blank: true,
            trim: true,
            initial: "0",
            label: "EFFECT.FIELDS.changes.element.value.label",
        });
    }
}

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
        options?: ValueFieldResolverResolveOptions,
    ): T | undefined {
        change.value = this.resolve(change.value, options);
        return super.applyChange(current, model, change, options);
    }

    createReplacementData({
        actor,
        item,
        origin,
        token,
    }: ValueFieldResolverReplacementData = {}): ValueFieldResolverReplacementData {
        return {
            actor: actor ?? item?.actor ?? token?.actor,
            item,
            origin: origin ?? (item?.isOfType("effect") ? item.system.origin : undefined),
            token: token ?? actor?.token,
        };
    }

    resolve(value: JSONValue = 0, options: ValueFieldResolverResolveOptions = {}): number {
        try {
            const replacementData = this.createReplacementData(options.replacementData);
            const resolved = this._castChangeDelta(value, replacementData);
            return this.processValue(resolved, options.processOptions);
        } catch (error: any) {
            console.warn(error);
            return 0;
        }
    }

    processValue(value: number, { max, min, step }: ValueFieldResolverProcessOptions = {}): number {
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

type ValueFieldResolverProcessOptions = {
    max?: number;
    min?: number;
    step?: number;
};

type ValueFieldResolverResolveOptions = {
    processOptions?: ValueFieldResolverProcessOptions;
    replacementData?: ValueFieldResolverReplacementData;
};

type ValueFieldResolverReplacementData = {
    actor?: ActorAFMBE | null;
    item?: ItemAFMBE | null;
    origin?: EffectItemOrigin | null;
    token?: TokenDocumentAFMBE | null;
};

export { ResolvableValueField, ValueFieldResolver };
export type { ValueFieldResolverProcessOptions, ValueFieldResolverReplacementData, ValueFieldResolverResolveOptions };
