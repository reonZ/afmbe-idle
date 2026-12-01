import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectTypeId } from "active-effect/types";
import { ItemAFMBE } from "item";
import { ActiveEffectTypeFieldConfigs } from ".";

abstract class ActiveEffectTypeAFMBE<
    TValue extends Record<string, any> = Record<string, any>,
    TFieldKey extends string = keyof TValue & string,
    TField extends [TFieldKey, DataField] = [TFieldKey, DataField],
> {
    abstract get fields(): TField[];
    abstract get id(): string;
    abstract get keys(): string[];

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id as ActiveEffectTypeId].label ?? this.id;
    }

    abstract createActiveEffect(parent: ItemAFMBE): Promise<ItemAFMBE[]>;
    abstract validateSource(parent: ItemAFMBE, data: DeepPartial<TValue>): void;

    getConfigs(parent: ItemAFMBE, key: TField[0], data: TValue): ActiveEffectTypeFieldConfigs | undefined {
        return { label: true };
    }

    getValue(parent: ItemAFMBE, key: TField[0], data: TValue): JSONValue {
        return data[key];
    }

    updateSource(parent: ItemAFMBE, change: ActiveEffectChangeData, value: DeepPartial<TValue>) {
        this.validateSource(parent, value);
        change.value = value;
    }
}

export { ActiveEffectTypeAFMBE };
