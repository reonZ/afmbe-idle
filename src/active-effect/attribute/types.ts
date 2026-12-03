import type { ActorAFMBE, CreatureAttributeField } from "actor";
import type { ActiveEffectAFMBE, AttributeEffectTypeDataModel } from "..";
import { ItemAFMBE } from "item";

type AttributeChangeSchema = {
    attribute: CreatureAttributeField<true, false>;
};

declare class AttributeActiveEffect<
    TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null,
> extends ActiveEffectAFMBE<TParent> {
    system: AttributeEffectTypeDataModel<this>;
}

export type { AttributeActiveEffect, AttributeChangeSchema };
