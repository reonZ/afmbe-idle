import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataModel } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActorAFMBE } from "actor";
import { EffectItemOriginSource, ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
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
        options?: ValueFieldResolverResolveOptions,
    ): T {
        change.value = this.resolve(change.value, options);
        return super.applyChange(current, model, change, options);
    }

    createReplacementData({
        actor,
        item,
        token,
    }: { actor?: ActorAFMBE | null; item?: ItemAFMBE | null; token?: TokenDocumentAFMBE | null } = {}): {
        actor: Maybe<ActorAFMBE>;
        item: Maybe<ItemAFMBE>;
        origin: Maybe<EffectItemOriginSource>;
        token: Maybe<TokenDocumentAFMBE>;
    } {
        return {
            actor: actor ?? item?.actor,
            item,
            origin: item?.isOfType("effect") ? item.system.origin : undefined,
            token: token ?? actor?.token,
        };
    }

    resolve(value: JSONValue, { processOptions, replacementData = {} }: ValueFieldResolverResolveOptions = {}): number {
        try {
            const resolved = this._castChangeDelta(value, replacementData);
            return this.processValue(resolved, processOptions);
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
    replacementData?: Record<string, any>;
};

export { ValueFieldResolver };
export type { ValueFieldResolverProcessOptions };
