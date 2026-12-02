import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataModel } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import fields = foundry.data.fields;

class PositiveIntegerField<T extends number = number> extends fields.NumberField<T, T, true, false, true> {
    constructor({ initial, label, max, min = 0 as T }: { initial?: T; label?: string; max?: T; min?: T } = {}) {
        super({
            required: true,
            nullable: false,
            integer: true,
            label,
            max,
            min,
            initial: initial ?? min,
        });
    }
}

class ResolvableNumberField extends fields.NumberField<number, number, true, false, true> {
    constructor({ integer = true }: { integer?: boolean } = {}) {
        super({
            required: true,
            nullable: false,
            integer,
            initial: 1,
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

class ResolvableStringField extends foundry.data.fields.StringField<string, string, true, false, boolean> {
    constructor() {
        super({
            required: true,
            nullable: false,
            blank: false,
            initial: "1",
            label: "EFFECT.FIELDS.changes.element.value.label",
        });
    }
}

export { PositiveIntegerField, ResolvableNumberField, ResolvableStringField };
