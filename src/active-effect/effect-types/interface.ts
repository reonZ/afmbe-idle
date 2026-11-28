import type { ItemAFMBE } from "item";

interface ActiveEffectTypeAFMBE<TValue extends any = any, TOptions extends Record<string, any> = Record<string, any>> {
    get id(): string;
    get key(): string;
    get template(): string;
    get title(): string;
    options(): TOptions;
    createActiveEffect(parent: ItemAFMBE, data: DeepPartial<TValue>): Promise<ItemAFMBE[]>;
    validateSource(value: DeepPartial<TValue>): TValue | false;
}

export type { ActiveEffectTypeAFMBE };
