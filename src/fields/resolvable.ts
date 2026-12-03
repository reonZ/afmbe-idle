import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataModel } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectAFMBE } from "active-effect";
import { ActorAFMBE } from "actor";
import { EffectDataModel, ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import fields = foundry.data.fields;

class ResolvableNumberField extends fields.NumberField<number, number, true, false, true> {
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

    resolve(value: JSONValue, replacementData: Record<string, any> = {}): number {
        try {
            replacementData = createReplacementData(replacementData);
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

function createReplacementData(data: ResolvableReplacementData = {}): Record<string, any> {
    const item =
        data.item ??
        (data.targetDoc instanceof ItemAFMBE ? data.targetDoc : undefined) ??
        data.effect?.item ??
        undefined;

    const actor =
        data.actor ??
        (data.targetDoc instanceof ActorAFMBE ? data.targetDoc : undefined) ??
        data.token?.actor ??
        item?.actor ??
        data.effect?.actor ??
        undefined;

    const token =
        data.token ??
        (data.targetDoc instanceof TokenDocumentAFMBE ? data.targetDoc : undefined) ??
        actor?.token ??
        undefined;

    const origin = data.origin ?? (item?.isOfType("effect") ? item.system.origin : undefined);

    return { actor, item, token, origin };
}

type ResolvableReplacementData = {
    actor?: ActorAFMBE | null;
    effect?: ActiveEffectAFMBE | null;
    item?: ItemAFMBE | null;
    origin?: EffectDataModel | null;
    targetDoc?: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE | null;
    token?: TokenDocumentAFMBE | null;
};

export { createReplacementData, ResolvableNumberField, ResolvableStringField };
