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

export { PositiveIntegerField };
