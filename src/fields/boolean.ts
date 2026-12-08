class BooleanField extends foundry.data.fields.BooleanField<boolean, boolean, true, false, true> {
    constructor({ label }: { label?: string } = {}) {
        super({
            required: true,
            nullable: false,
            initial: false,
            label,
        });
    }
}

export { BooleanField };
