import { ActiveEffectTypeId } from "active-effect/types";
import { ItemAFMBE } from "item";
import { ActiveEffectTypeField } from ".";

abstract class ActiveEffectTypeAFMBE<TValue extends any = any> {
    abstract get id(): string;
    abstract get key(): string;

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id as ActiveEffectTypeId].label ?? this.id;
    }

    abstract createActiveEffect(parent: ItemAFMBE, data: DeepPartial<TValue>): Promise<ItemAFMBE[]>;
    abstract getEntries(item: ItemAFMBE, data: TValue): ActiveEffectTypeField[];
    abstract validateSource(value: DeepPartial<TValue>): TValue | false;
}

export { ActiveEffectTypeAFMBE };
