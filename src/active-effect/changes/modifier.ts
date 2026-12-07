import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { ActiveEffectAFMBE } from "active-effect";
import {
    ActorAFMBE,
    CREATURE_MODIFIER_AFFECTS,
    CreatureAFMBE,
    CreatureAttributeField,
    CreatureModifier,
    CreatureModifierData,
    CreatureModifierSchema,
} from "actor";
import { BooleanField, ResolvableValueField } from "fields";
import * as R from "remeda";
import { BaseActiveEffectChange } from ".";
import fields = foundry.data.fields;

class ModifierActiveEffectChange extends BaseActiveEffectChange<
    CreatureModifierSchema,
    CreatureAFMBE,
    CreatureModifier[]
> {
    static type: "modifier" = "modifier";
    static changeKeys: string[] = ["system.modifiers"];
    static fieldKeys: string[] = [...super.fieldKeys];

    static defineValueSchema(): CreatureModifierSchema {
        return {
            active: new BooleanField(),
            affects: new fields.StringField({
                required: true,
                nullable: false,
                initial: CREATURE_MODIFIER_AFFECTS[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS, R.prop("label")),
            }),
            label: new fields.StringField({
                required: true,
                nullable: false,
                blank: true,
                trim: true,
                initial: "",
            }),
            targets: new fields.SchemaField({
                attribute: new CreatureAttributeField({
                    nullable: true,
                    required: false,
                }),
                traits: new fields.ArrayField(
                    new fields.StringField({
                        required: true,
                        nullable: false,
                        blank: false,
                    }),
                ),
            }),
            value: new ResolvableValueField(),
        };
    }

    static applyChange(
        effect: ActiveEffectAFMBE | undefined,
        actor: CreatureAFMBE,
        current: CreatureModifier[],
        data: DeepPartial<CreatureModifierData>,
        options: { replacementData?: Record<string, any>; modifyTarget?: boolean },
    ): CreatureModifier[] {
        const modifier = new CreatureModifier(data, { parent: actor, origin: effect?.item });
        return current.concat(modifier);
    }

    static isValidTargetDocument(targetDoc: ClientDocument): targetDoc is CreatureAFMBE {
        return targetDoc instanceof ActorAFMBE && targetDoc.isOfType("creature");
    }

    static isValidTargetValue(value: unknown): value is CreatureModifier[] {
        return R.isArray(value);
    }
}

export { ModifierActiveEffectChange };
