import type { StringField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActorAFMBE, CreatureSecondaryType } from "actor";
import type { ItemAFMBE } from "item";
import type { SecondaryEffectTypeDataModel } from ".";
import type { ActiveEffectAFMBE } from "..";

type SecondaryChangeSchemaExtension = {
    attribute: StringField<CreatureSecondaryType, CreatureSecondaryType, true, false, true>;
};

type SecondaryChangeKey = `system.${CreatureSecondaryType}.max`;

declare class SecondaryActiveEffect<
    TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null,
> extends ActiveEffectAFMBE<TParent> {
    system: SecondaryEffectTypeDataModel<this>;
}

export type { SecondaryActiveEffect, SecondaryChangeKey, SecondaryChangeSchemaExtension };
