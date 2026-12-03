import type { ActorAFMBE, CreatureAttributeField, CreatureAttributeType } from "actor";
import type { ItemAFMBE } from "item";
import type { ActiveEffectAFMBE, AttributeEffectTypeDataModel } from "..";

type AttributeChangeSchemaExtension = {
    attribute: CreatureAttributeField<true, false>;
};

type AttributeChangeKey = `system.attributes.${CreatureAttributeType}`;

declare class AttributeActiveEffect<
    TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null,
> extends ActiveEffectAFMBE<TParent> {
    system: AttributeEffectTypeDataModel<this>;
}

export type { AttributeActiveEffect, AttributeChangeKey, AttributeChangeSchemaExtension };
