import { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectTypeId } from "active-effect/types";
import { ItemAFMBE } from "item";

abstract class ActiveEffectTypeAFMBE<
    TValue extends any = any,
    TOptions extends Record<string, any> = Record<string, any>,
    TSchema extends Record<string, DataField> = Record<string, DataField>,
> {
    abstract get id(): string;
    abstract get key(): string;
    abstract get schema(): TSchema;
    abstract get template(): string;

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id as ActiveEffectTypeId].label ?? this.id;
    }

    abstract options(item: ItemAFMBE, data: TValue): TOptions;
    abstract createActiveEffect(parent: ItemAFMBE, data: DeepPartial<TValue>): Promise<ItemAFMBE[]>;
    abstract validateSource(value: DeepPartial<TValue>): TValue | false;
}

export { ActiveEffectTypeAFMBE };
